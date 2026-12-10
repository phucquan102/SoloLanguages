import {afterEach,describe,expect,it,vi} from 'vitest';
import {createHash} from 'node:crypto';
import {access,link,mkdir,mkdtemp,readFile,rename,rm,symlink,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {prepareAudio,restoreAudio,validateAudioEntries,validateAudioManifest} from '../audio.mjs';

const work=[];const key='1234567890abcdef';
async function fixture(){const dir=await mkdtemp(join(tmpdir(),'solo-audio-test-'));work.push(dir);await mkdir(join(dir,'languages','xx','audio'),{recursive:true});await writeFile(join(dir,'languages','xx','audio',`${key}.m4a`),'sample audio bytes');return dir;}
afterEach(async()=>{vi.restoreAllMocks();for(const dir of work.splice(0))await rm(dir,{recursive:true,force:true});});
describe('deployment audio release',()=>{
  it('packages generated audio and restores exactly the checked release without a network request',async()=>{
    const projectRoot=await fixture();const packed=await prepareAudio({repo:'owner/project',projectRoot});
    expect(packed.files).toBe(1);expect(packed.url).toContain(`/releases/download/${packed.tag}/speech.tar`);
    await rm(join(projectRoot,'languages','xx','audio'),{recursive:true});await restoreAudio({projectRoot});
    expect(await readFile(join(projectRoot,'languages','xx','audio',`${key}.m4a`),'utf8')).toBe('sample audio bytes');
    expect(createHash('sha256').update(await readFile(packed.archive)).digest('hex')).toBe(packed.sha256);
  });
  it('refuses a corrupt archive without overwriting existing audio',async()=>{
    const projectRoot=await fixture(),packed=await prepareAudio({repo:'owner/project',projectRoot});
    await writeFile(packed.archive,'corrupt');await expect(restoreAudio({projectRoot})).rejects.toThrow('checksum/size mismatch');
    expect(await readFile(join(projectRoot,'languages','xx','audio',`${key}.m4a`),'utf8')).toBe('sample audio bytes');
  });
  it('does not follow symlinks when packing or replacing audio',async()=>{
    const projectRoot=await fixture(),outside=join(projectRoot,'outside');await writeFile(outside,'keep');
    const target=join(projectRoot,'languages','xx','audio',`${key}.m4a`);const packed=await prepareAudio({repo:'owner/project',projectRoot});
    await rm(target);await symlink(outside,target);
    await expect(prepareAudio({repo:'owner/project',projectRoot})).rejects.toThrow('regular generated audio');
    await expect(restoreAudio({projectRoot})).rejects.toThrow('regular file');expect(await readFile(outside,'utf8')).toBe('keep');
    expect(packed.files).toBe(1);
  });
  it('rejects traversal, links, duplicate archive paths and unexpected file counts',()=>{
    const path=`xx/audio/${key}.m4a`;
    expect(()=>validateAudioEntries(path,'-rw-r--r-- mock',1)).not.toThrow();
    for(const name of ['../secret',`xx/audio/../${key}.m4a`,'/tmp/secret','xx/audio/.env'])expect(()=>validateAudioEntries(name,'-rw-r--r-- mock',1)).toThrow();
    expect(()=>validateAudioEntries(path,'lrwxrwxrwx mock',1)).toThrow();
    expect(()=>validateAudioEntries(`${path}\n${path}`,'- mock\n- mock',2)).toThrow();
    expect(()=>validateAudioEntries(path,'- mock',2)).toThrow();
  });
  it('requires a bounded, checksummed HTTPS GitHub release manifest',()=>{
    const good={version:1,files:1,bytes:10240,sha256:'a'.repeat(64),url:'https://github.com/owner/repo/releases/download/audio-aaaaaaaaaaaa/speech.tar'};
    expect(validateAudioManifest(good)).toBe(good);
    for(const change of [{files:0},{bytes:600*1024*1024},{sha256:'bad'},{url:'http://github.com/owner/repo/releases/download/audio-aaaaaaaaaaaa/speech.tar'},{url:'https://user:secret@github.com/owner/repo/releases/download/audio-aaaaaaaaaaaa/speech.tar'},{url:'https://other.example/speech.tar'}])expect(()=>validateAudioManifest({...good,...change})).toThrow();
  });
  it('fails explicitly if no generated audio is present',async()=>{
    const projectRoot=await fixture();await rm(join(projectRoot,'languages','xx','audio'),{recursive:true});
    await expect(prepareAudio({repo:'owner/project',projectRoot})).rejects.toThrow('No generated audio');
  });
  it('publishes only added audio and restores base plus delta into a clean audio folder',async()=>{
    const projectRoot=await fixture(),base=await prepareAudio({repo:'owner/project',projectRoot});
    const added='abcdef0123456789.m4a';await writeFile(join(projectRoot,'languages','xx','audio',added),'new audio bytes');
    const delta=await prepareAudio({repo:'owner/project',projectRoot});
    expect(delta).toMatchObject({version:2,files:2,changed:true,mode:'incremental',upload:{files:1}});
    expect(delta.layers[0].sha256).toBe(base.sha256);
    await rm(join(projectRoot,'languages','xx','audio'),{recursive:true});
    await restoreAudio({projectRoot});
    expect(await readFile(join(projectRoot,'languages','xx','audio',`${key}.m4a`),'utf8')).toBe('sample audio bytes');
    expect(await readFile(join(projectRoot,'languages','xx','audio',added),'utf8')).toBe('new audio bytes');
    const unchanged=await prepareAudio({repo:'owner/project',projectRoot});
    expect(unchanged).toMatchObject({changed:false,uploads:[]});
    expect(JSON.parse(await readFile(join(projectRoot,'deploy','audio.json'),'utf8')).layers).toEqual(delta.layers);
  });
  it('detects replacement voice bytes even when the name and file length stay the same',async()=>{
    const projectRoot=await fixture();await prepareAudio({repo:'owner/project',projectRoot});
    await writeFile(join(projectRoot,'languages','xx','audio',`${key}.m4a`),'edited audio bytes');
    const delta=await prepareAudio({repo:'owner/project',projectRoot});expect(delta).toMatchObject({version:2,files:1,upload:{files:1}});
    await rm(join(projectRoot,'languages','xx','audio'),{recursive:true});await restoreAudio({projectRoot});
    expect(await readFile(join(projectRoot,'languages','xx','audio',`${key}.m4a`),'utf8')).toBe('edited audio bytes');
  });
  it('downloads and verifies every referenced layer on a build machine without cached releases',async()=>{
    const projectRoot=await fixture(),base=await prepareAudio({repo:'owner/project',projectRoot});
    const added='abcdef0123456789.m4a';await writeFile(join(projectRoot,'languages','xx','audio',added),'new audio bytes');
    const delta=await prepareAudio({repo:'owner/project',projectRoot});
    const bodies=new Map([[base.url,await readFile(base.archive)],[delta.upload.url,await readFile(delta.archive)]]);
    await rm(join(projectRoot,'artifacts'),{recursive:true});await rm(join(projectRoot,'languages','xx','audio'),{recursive:true});
    const request=vi.spyOn(globalThis,'fetch').mockImplementation(async url=>new Response(bodies.get(String(url)),{status:200}));
    await restoreAudio({projectRoot});expect(request).toHaveBeenCalledTimes(2);
    expect(await readFile(join(projectRoot,'languages','xx','audio',`${key}.m4a`),'utf8')).toBe('sample audio bytes');
    expect(await readFile(join(projectRoot,'languages','xx','audio',added),'utf8')).toBe('new audio bytes');
  });
  it('stops an oversized download before overwriting project audio',async()=>{
    const projectRoot=await fixture(),base=await prepareAudio({repo:'owner/project',projectRoot});
    await rm(base.archive);vi.spyOn(globalThis,'fetch').mockImplementation(async()=>new Response(Buffer.alloc(base.bytes+1)));
    await expect(restoreAudio({projectRoot})).rejects.toThrow('download exceeds manifest size');
    expect(await readFile(join(projectRoot,'languages','xx','audio',`${key}.m4a`),'utf8')).toBe('sample audio bytes');
  });
  it('verifies later layers and the unique file count before overwriting project audio',async()=>{
    const projectRoot=await fixture();await prepareAudio({repo:'owner/project',projectRoot});
    await writeFile(join(projectRoot,'languages','xx','audio','abcdef0123456789.m4a'),'new audio bytes');
    const delta=await prepareAudio({repo:'owner/project',projectRoot});
    const target=join(projectRoot,'languages','xx','audio',`${key}.m4a`);await writeFile(target,'keep local');
    const manifestFile=join(projectRoot,'deploy','audio.json');
    const manifest=JSON.parse(await readFile(manifestFile,'utf8'));await writeFile(manifestFile,JSON.stringify({...manifest,files:3}));
    await expect(restoreAudio({projectRoot})).rejects.toThrow('final file count');
    await writeFile(manifestFile,JSON.stringify(manifest));await writeFile(delta.archive,'corrupt');
    await expect(restoreAudio({projectRoot})).rejects.toThrow('checksum/size mismatch');
    expect(await readFile(target,'utf8')).toBe('keep local');
  });
  it('compacts a snapshot when files are deleted or a full release is explicitly requested',async()=>{
    const projectRoot=await fixture();await prepareAudio({repo:'owner/project',projectRoot});
    const added=join(projectRoot,'languages','xx','audio','abcdef0123456789.m4a');await writeFile(added,'new audio bytes');
    await prepareAudio({repo:'owner/project',projectRoot});await rm(added);
    expect(await prepareAudio({repo:'owner/project',projectRoot})).toMatchObject({version:1,files:1,mode:'full'});
    expect(await prepareAudio({repo:'owner/project',projectRoot,full:true})).toMatchObject({version:1,files:1,mode:'full'});
  });
  it('bounds the layer chain and refuses duplicate, nested and oversized layers',()=>{
    const layer={version:1,files:1,bytes:10240,sha256:'a'.repeat(64),url:'https://github.com/owner/repo/releases/download/audio-aaaaaaaaaaaa/speech.tar'};
    const other={...layer,sha256:'b'.repeat(64),url:layer.url.replace('aaaaaaaaaaaa','bbbbbbbbbbbb')};
    expect(validateAudioManifest({version:2,files:2,layers:[layer,other]}).version).toBe(2);
    for(const change of [{files:0},{layers:[]},{layers:[layer,layer]},{layers:[layer,{version:2,files:1,layers:[]}]},{layers:Array.from({length:9},()=>layer)},{layers:[{...layer,bytes:300*1024*1024},{...other,bytes:300*1024*1024}]}])expect(()=>validateAudioManifest({version:2,files:2,layers:[layer,other],...change})).toThrow();
  });
  it('does not overwrite an existing hard link target outside the audio folder',async()=>{
    const projectRoot=await fixture();await prepareAudio({repo:'owner/project',projectRoot});
    const outside=join(projectRoot,'outside'),target=join(projectRoot,'languages','xx','audio',`${key}.m4a`);
    await writeFile(outside,'keep');await rm(target);await link(outside,target);
    await expect(restoreAudio({projectRoot})).rejects.toThrow('regular file');expect(await readFile(outside,'utf8')).toBe('keep');
  });
  it('preflights later targets before overwriting an earlier valid file',async()=>{
    const projectRoot=await fixture(),folder=join(projectRoot,'languages','xx','audio');
    const second=join(folder,'abcdef0123456789.m4a');await writeFile(second,'new audio bytes');
    await prepareAudio({repo:'owner/project',projectRoot});
    const first=join(folder,`${key}.m4a`),outside=join(projectRoot,'outside');await writeFile(first,'keep local');await writeFile(outside,'keep outside');
    await rm(second);await symlink(outside,second);
    await expect(restoreAudio({projectRoot})).rejects.toThrow('regular file');
    expect(await readFile(first,'utf8')).toBe('keep local');expect(await readFile(outside,'utf8')).toBe('keep outside');
  });
  it('does not pack a linked audio directory or create directories through a linked target ancestor',async()=>{
    const projectRoot=await fixture();await prepareAudio({repo:'owner/project',projectRoot});
    const language=join(projectRoot,'languages','xx'),outside=join(projectRoot,'outside');await mkdir(outside);
    await rename(language,join(projectRoot,'saved-language'));await symlink(outside,language);
    await expect(restoreAudio({projectRoot})).rejects.toThrow('target directory');
    await expect(access(join(outside,'audio'))).rejects.toMatchObject({code:'ENOENT'});
    await mkdir(join(outside,'audio'));await writeFile(join(outside,'audio',`${key}.m4a`),'keep outside');
    await expect(prepareAudio({repo:'owner/project',projectRoot})).rejects.toThrow('source directory');
  });
});
