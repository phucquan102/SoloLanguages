import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createReadStream,createWriteStream} from 'node:fs';
import {access,lstat,mkdir,mkdtemp,readFile,readdir,realpath,rename,rm,stat,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root=fileURLToPath(new URL('../../',import.meta.url));
const audioPath=/^[a-z][a-z0-9-]{1,15}\/audio\/[a-f0-9]{16}\.m4a$/;
const maxArchiveBytes=512*1024*1024;
const maxLayers=8;
// Large GitHub release assets can take several minutes to reach a Render build region.
const audioDownloadTimeoutMs=5*60*1000;
async function digest(file){const hash=createHash('sha256');for await(const part of createReadStream(file))hash.update(part);return hash.digest('hex');}
export function validateAudioManifest(value){
  if(value?.version===2){
    if(!Number.isSafeInteger(value.files)||value.files<1||value.files>100000||!Array.isArray(value.layers)||value.layers.length<2||value.layers.length>maxLayers)throw new Error('Invalid deployment audio manifest');
    for(const layer of value.layers){if(layer?.version!==1)throw new Error('Audio layers must be flat version-one archives');validateAudioManifest(layer);}
    if(new Set(value.layers.map(layer=>layer.sha256)).size!==value.layers.length||value.layers.reduce((n,layer)=>n+layer.bytes,0)>maxArchiveBytes)throw new Error('Duplicate or oversized audio layers');
    return value;
  }
  if(!value||value.version!==1||!Number.isSafeInteger(value.files)||value.files<1||value.files>100000||!Number.isSafeInteger(value.bytes)||value.bytes<1024||value.bytes>maxArchiveBytes||!/^[a-f0-9]{64}$/.test(value.sha256))throw new Error('Invalid deployment audio manifest');
  const url=new URL(value.url);
  if(url.protocol!=='https:'||url.hostname!=='github.com'||url.username||url.password||url.port||url.search||url.hash||!/^\/[\w.-]+\/[\w.-]+\/releases\/download\/audio-[a-f0-9]{12}\/speech\.tar$/.test(url.pathname))throw new Error('Expected a public GitHub release audio URL');
  return value;
}
const layersOf=manifest=>manifest.version===1?[manifest]:manifest.layers;
/** Inspect the tar before extraction. Only regular M4A files in language audio folders are allowed. */
export function validateAudioEntries(names,details,expectedCount){
  const paths=names.trimEnd().split('\n');const records=details.trimEnd().split('\n');
  if(paths.length!==expectedCount||records.length!==paths.length||new Set(paths).size!==paths.length||paths.some(p=>!audioPath.test(p))||records.some(line=>!line.startsWith('-')))throw new Error('Audio archive contains invalid paths, links or file count');
}
/** Verify every layer before writing any project audio. Later layers can replace existing voice files. */
async function stageAudio(manifest,projectRoot,work){
  const staged=join(work,'languages');await mkdir(staged,{recursive:true});
  const names=new Set();
  for(const [index,layer]of layersOf(manifest).entries()){
    const tag=new URL(layer.url).pathname.split('/').at(-2),cached=join(projectRoot,'artifacts','deploy',tag,'speech.tar');
    let archive=cached;
    try{await access(cached);}catch(error){
      if(error.code!=='ENOENT')throw error;
      archive=join(work,`speech-${index}.tar`);
      try {
        const response=await fetch(layer.url,{signal:AbortSignal.timeout(audioDownloadTimeoutMs)});
        if(!response.ok||!response.body)throw new Error(`Audio release download failed (HTTP ${response.status}). Publish the matching GitHub release before deploying.`);
        let received=0;
        async function* bounded(){for await(const part of Readable.fromWeb(response.body)){received+=part.length;if(received>layer.bytes)throw new Error('Audio download exceeds manifest size');yield part;}}
        await pipeline(bounded(),createWriteStream(archive,{flags:'wx'}));
      } catch (downloadError) {
        throw new Error(`Could not download audio release ${tag}: ${downloadError.message}`, {cause:downloadError});
      }
    }
    if((await stat(archive)).size!==layer.bytes||await digest(archive)!==layer.sha256)throw new Error('Deployment audio checksum/size mismatch');
    const opts={encoding:'utf8',maxBuffer:32*1024*1024};
    const listed=execFileSync('tar',['-tf',archive],opts);
    validateAudioEntries(listed,execFileSync('tar',['-tvf',archive],opts),layer.files);
    execFileSync('tar',['-xf',archive,'-C',staged,'--no-same-owner','--no-same-permissions']);
    for(const name of listed.trimEnd().split('\n')){
      const info=await lstat(join(staged,name));
      if(!info.isFile()||info.size===0||info.nlink!==1)throw new Error('Expected nonempty regular archived audio files');
      names.add(name);
    }
  }
  if(names.size!==manifest.files)throw new Error('Audio layers do not match the final file count');
  return {staged,names};
}
export async function prepareAudio({repo,projectRoot=root,full=false}={}){
  projectRoot=await realpath(projectRoot);
  if(!/^[\w.-]+\/[\w.-]+$/.test(repo??''))throw new Error('Use --repo=owner/repository');
  const languages=join(projectRoot,'languages'),files=[];
  for(const language of (await readdir(languages)).sort()){
    if(!/^[a-z][a-z0-9-]{1,15}$/.test(language))continue;
    const audio=join(languages,language,'audio');
    let entries;try{entries=await readdir(audio);}catch(error){if(error.code==='ENOENT')continue;throw error;}
    if(await realpath(audio)!==resolve(audio))throw new Error('Audio source directory must not contain symlinks');
    for(const file of entries.sort()){
      if(!file.endsWith('.m4a'))continue;
      const name=`${language}/audio/${file}`,info=await lstat(join(audio,file));
      if(!audioPath.test(name)||!info.isFile()||info.size===0||info.nlink!==1)throw new Error('Expected nonempty regular generated audio files');
      files.push(name);
    }
  }
  if(!files.length)throw new Error('No generated audio. Run the language audio generation script first.');
  const work=await mkdtemp(join(tmpdir(),'solo-audio-release-'));
  try{
    let previous;
    if(!full){try{previous=validateAudioManifest(JSON.parse(await readFile(join(projectRoot,'deploy','audio.json'),'utf8')));}catch(error){if(error.code!=='ENOENT')throw error;}}
    let selected=files,mode='full';
    if(previous&&layersOf(previous).length<maxLayers){
      const {staged,names}=await stageAudio(previous,projectRoot,work);
      // Deletions require a compact full snapshot, otherwise a restored base would reintroduce deleted files.
      const current=new Set(files);
      if([...names].every(name=>current.has(name))){
        selected=[];
        for(const name of files){
          const before=join(staged,name),after=join(languages,name);
          if(!names.has(name)||(await stat(before)).size!==(await stat(after)).size||await digest(before)!==await digest(after))selected.push(name);
        }
        if(!selected.length)return {...previous,changed:false,uploads:[]};
        mode='incremental';
      }
    }
    const list=join(work,'files'),archive=join(work,'speech.tar');await writeFile(list,selected.join('\0')+'\0');
    execFileSync('tar',['--format=ustar','-cf',archive,'-C',languages,'--null','-T',list],{env:{...process.env,COPYFILE_DISABLE:'1'},stdio:['ignore','ignore','pipe']});
    const sha256=await digest(archive),bytes=(await stat(archive)).size,tag=`audio-${sha256.slice(0,12)}`;
    const upload=validateAudioManifest({version:1,files:selected.length,bytes,sha256,url:`https://github.com/${repo}/releases/download/${tag}/speech.tar`});
    const manifest=mode==='full'?upload:validateAudioManifest({version:2,files:files.length,layers:[...layersOf(previous),upload]});
    const destination=join(projectRoot,'artifacts','deploy',tag);await mkdir(destination,{recursive:true});await rename(archive,join(destination,'speech.tar'));
    await mkdir(join(projectRoot,'deploy'),{recursive:true});await writeFile(join(projectRoot,'deploy','audio.json'),JSON.stringify(manifest,null,2)+'\n');
    return {...manifest,changed:true,mode,tag,archive:join(destination,'speech.tar'),upload,uploads:[upload]};
  }finally{await rm(work,{recursive:true,force:true});}
}
export async function restoreAudio({projectRoot=root}={}){
  projectRoot=await realpath(projectRoot);
  const manifest=validateAudioManifest(JSON.parse(await readFile(join(projectRoot,'deploy','audio.json'),'utf8')));
  const work=await mkdtemp(join(tmpdir(),'solo-audio-download-'));
  try{
    const {staged,names}=await stageAudio(manifest,projectRoot,work);
    // Preflight every existing target and ancestor before creating directories or replacing any files.
    const checkedDirectories=new Set();
    for(const name of names){
      let parent=projectRoot;
      for(const component of ['languages',...name.split('/').slice(0,-1)]){
        parent=join(parent,component);if(checkedDirectories.has(parent))continue;
        try{if(!(await lstat(parent)).isDirectory())throw new Error('Audio target directory must not contain symlinks or non-directories');}catch(error){if(error.code!=='ENOENT')throw error;}
        checkedDirectories.add(parent);
      }
      const target=join(projectRoot,'languages',name);
      try{const info=await lstat(target);if(!info.isFile()||info.nlink!==1)throw new Error('Audio target must be a regular file');}catch(error){if(error.code!=='ENOENT')throw error;}
    }
    for(const name of names){
      const target=join(projectRoot,'languages',name);await mkdir(dirname(target),{recursive:true});
      await writeFile(target,await readFile(join(staged,name)));
    }
    return manifest;
  }finally{await rm(work,{recursive:true,force:true});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{
    const mode=process.argv[2];const result=mode==='prepare'?await prepareAudio({repo:process.argv.find(a=>a.startsWith('--repo='))?.slice(7),full:process.argv.includes('--full')}):mode==='restore'?await restoreAudio():undefined;
    if(!result)throw new Error('Usage: audio.mjs prepare --repo=owner/repository | restore');
    console.log(JSON.stringify(result));
  }catch(error){console.error(error.message);process.exitCode=1;}
}
