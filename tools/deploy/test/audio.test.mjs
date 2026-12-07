import {afterEach,describe,expect,it} from 'vitest';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,readFile,rm,symlink,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {prepareAudio,restoreAudio,validateAudioEntries,validateAudioManifest} from '../audio.mjs';

const work=[];const key='1234567890abcdef';
async function fixture(){const dir=await mkdtemp(join(tmpdir(),'solo-audio-test-'));work.push(dir);await mkdir(join(dir,'languages','xx','audio'),{recursive:true});await writeFile(join(dir,'languages','xx','audio',`${key}.m4a`),'sample audio bytes');return dir;}
afterEach(async()=>{for(const dir of work.splice(0))await rm(dir,{recursive:true,force:true});});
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
});
