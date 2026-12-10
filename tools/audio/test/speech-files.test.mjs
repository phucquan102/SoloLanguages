import {afterEach,describe,expect,it} from 'vitest';
import {mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {needsGeneration,profileKey,replaceSpeechFile,speechProfiles} from '../../../languages/ko/scripts/speech-files.mjs';
const roots=[];
afterEach(async()=>{await Promise.all(roots.splice(0).map(root=>rm(root,{recursive:true,force:true})));});
async function target(){const root=await mkdtemp(join(tmpdir(),'solo-speech-test-'));roots.push(root);const file=join(root,'voice.m4a');await writeFile(file,'last playable audio');return {root,file};}
describe('speech regeneration',()=>{
 it('keeps playable audio and removes staging files after provider failure',async()=>{
  const {root,file}=await target();
  await expect(replaceSpeechFile(file,async staged=>{await writeFile(staged,'partial');throw new Error('provider failed');})).rejects.toThrow('provider failed');
  expect(await readFile(file,'utf8')).toBe('last playable audio');expect(await readdir(root)).toEqual(['voice.m4a']);
 });
 it('rejects an empty result without replacing audio',async()=>{
  const {file}=await target();await expect(replaceSpeechFile(file,staged=>writeFile(staged,''))).rejects.toThrow('nonempty');
  expect(await readFile(file,'utf8')).toBe('last playable audio');
 });
 it('replaces audio only after a complete result is available',async()=>{
  const {root,file}=await target();await replaceSpeechFile(file,async staged=>{expect(await readFile(file,'utf8')).toBe('last playable audio');await writeFile(staged,'new voice');});
  expect(await readFile(file,'utf8')).toBe('new voice');expect(await readdir(root)).toEqual(['voice.m4a']);
 });
 it('rebuilds legacy Vietnamese narration, reuses unchanged Korean and resumes matching profiles',()=>{
  expect(needsGeneration(true,undefined,speechProfiles.vi)).toBe(true);
  expect(needsGeneration(true,undefined,speechProfiles.ko)).toBe(false);
  expect(needsGeneration(true,profileKey(speechProfiles.vi),speechProfiles.vi)).toBe(false);
  expect(needsGeneration(true,profileKey({...speechProfiles.vi,pitch:'0Hz'}),speechProfiles.vi)).toBe(true);
  expect(needsGeneration(false,profileKey(speechProfiles.vi),speechProfiles.vi)).toBe(true);
 });
});
