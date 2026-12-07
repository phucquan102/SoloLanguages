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
async function digest(file){const hash=createHash('sha256');for await(const part of createReadStream(file))hash.update(part);return hash.digest('hex');}
export function validateAudioManifest(value){
  if(!value||value.version!==1||!Number.isSafeInteger(value.files)||value.files<1||value.files>100000||!Number.isSafeInteger(value.bytes)||value.bytes<1024||value.bytes>maxArchiveBytes||!/^[a-f0-9]{64}$/.test(value.sha256))throw new Error('Invalid deployment audio manifest');
  const url=new URL(value.url);
  if(url.protocol!=='https:'||url.hostname!=='github.com'||url.username||url.password||url.port||url.search||url.hash||!/^\/[\w.-]+\/[\w.-]+\/releases\/download\/audio-[a-f0-9]{12}\/speech\.tar$/.test(url.pathname))throw new Error('Expected a public GitHub release audio URL');
  return value;
}
/** Inspect the tar before extraction. Only regular M4A files in language audio folders are allowed. */
export function validateAudioEntries(names,details,expectedCount){
  const paths=names.trimEnd().split('\n');const records=details.trimEnd().split('\n');
  if(paths.length!==expectedCount||records.length!==paths.length||new Set(paths).size!==paths.length||paths.some(p=>!audioPath.test(p))||records.some(line=>!line.startsWith('-')))throw new Error('Audio archive contains invalid paths, links or file count');
}
export async function prepareAudio({repo,projectRoot=root}={}){
  projectRoot=await realpath(projectRoot);
  if(!/^[\w.-]+\/[\w.-]+$/.test(repo??''))throw new Error('Use --repo=owner/repository');
  const languages=join(projectRoot,'languages'),files=[];
  for(const language of (await readdir(languages)).sort()){
    if(!/^[a-z][a-z0-9-]{1,15}$/.test(language))continue;
    const audio=join(languages,language,'audio');
    let entries;try{entries=await readdir(audio);}catch(error){if(error.code==='ENOENT')continue;throw error;}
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
    const list=join(work,'files'),archive=join(work,'speech.tar');await writeFile(list,files.join('\0')+'\0');
    execFileSync('tar',['--format=ustar','-cf',archive,'-C',languages,'--null','-T',list],{env:{...process.env,COPYFILE_DISABLE:'1'},stdio:['ignore','ignore','pipe']});
    const sha256=await digest(archive),bytes=(await stat(archive)).size,tag=`audio-${sha256.slice(0,12)}`;
    const manifest=validateAudioManifest({version:1,files:files.length,bytes,sha256,url:`https://github.com/${repo}/releases/download/${tag}/speech.tar`});
    const destination=join(projectRoot,'artifacts','deploy',tag);await mkdir(destination,{recursive:true});await rename(archive,join(destination,'speech.tar'));
    await mkdir(join(projectRoot,'deploy'),{recursive:true});await writeFile(join(projectRoot,'deploy','audio.json'),JSON.stringify(manifest,null,2)+'\n');
    return {tag,archive:join(destination,'speech.tar'),...manifest};
  }finally{await rm(work,{recursive:true,force:true});}
}
export async function restoreAudio({projectRoot=root}={}){
  projectRoot=await realpath(projectRoot);
  const manifest=validateAudioManifest(JSON.parse(await readFile(join(projectRoot,'deploy','audio.json'),'utf8')));
  const tag=new URL(manifest.url).pathname.split('/').at(-2),cached=join(projectRoot,'artifacts','deploy',tag,'speech.tar');
  const work=await mkdtemp(join(tmpdir(),'solo-audio-download-'));let archive=cached;
  try{
    try{await access(cached);}catch{
      archive=join(work,'speech.tar');const response=await fetch(manifest.url,{signal:AbortSignal.timeout(120000)});
      if(!response.ok||!response.body)throw new Error(`Audio release download failed (HTTP ${response.status}). Publish the matching GitHub release before deploying.`);
      let received=0;
      async function* bounded(){for await(const part of Readable.fromWeb(response.body)){received+=part.length;if(received>manifest.bytes)throw new Error('Audio download exceeds manifest size');yield part;}}
      await pipeline(bounded(),createWriteStream(archive,{flags:'wx'}));
    }
    if((await stat(archive)).size!==manifest.bytes||await digest(archive)!==manifest.sha256)throw new Error('Deployment audio checksum/size mismatch');
    const opts={encoding:'utf8',maxBuffer:32*1024*1024};
    validateAudioEntries(execFileSync('tar',['-tf',archive],opts),execFileSync('tar',['-tvf',archive],opts),manifest.files);
    const staged=join(work,'languages');await mkdir(staged);execFileSync('tar',['-xf',archive,'-C',staged,'--no-same-owner','--no-same-permissions']);
    // Extract into a new directory first; never let an existing local symlink redirect writes.
    const names=execFileSync('tar',['-tf',archive],opts).trimEnd().split('\n');
    for(const name of names){
      const target=join(projectRoot,'languages',name);await mkdir(dirname(target),{recursive:true});
      const parent=await realpath(dirname(target));
      if(parent!==resolve(dirname(target)))throw new Error('Audio target directory must not contain symlinks');
      try{if(!(await lstat(target)).isFile())throw new Error('Audio target must be a regular file');}catch(error){if(error.code!=='ENOENT')throw error;}
      await writeFile(target,await readFile(join(staged,name)));
    }
    return manifest;
  }finally{await rm(work,{recursive:true,force:true});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{
    const mode=process.argv[2];const result=mode==='prepare'?await prepareAudio({repo:process.argv.find(a=>a.startsWith('--repo='))?.slice(7)}):mode==='restore'?await restoreAudio():undefined;
    if(!result)throw new Error('Usage: audio.mjs prepare --repo=owner/repository | restore');
    console.log(JSON.stringify(result));
  }catch(error){console.error(error.message);process.exitCode=1;}
}
