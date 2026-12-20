#!/usr/bin/env node
// Pre-generates speech using Hoài My, Yuna, and SunHi (Korean listening), encoded with afconvert.
// Collects every narration segment, example `speak` item, listening stimulus and vocabulary headword/example.
// Reuses matching voice profiles; replaces files atomically when a voice changes. Output is git-ignored.
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { audioKey } from '@solo/core';
import pack from '../src/content/index.ts';
import { vocabularyBank } from '../src/content/bank/index.ts';
import {needsGeneration,profileFor,profileKey,replaceSpeechFile} from './speech-files.mjs';

const execAsync = promisify(execFile);
// A stalled system voice must not leave generation running indefinitely.
const run = (file, args) => execAsync(file, args, { timeout: 120_000, killSignal: 'SIGKILL' });
const OUT = fileURLToPath(new URL('../audio/', import.meta.url));
const EDGE_TTS=process.env.SOLO_EDGE_TTS??'edge-tts';
const PROFILE_FILE=join(OUT,'.speech-profiles.json');
const DEFAULT_LANG = 'ko-KR';
// macOS voices can stall when several say processes run together.
const CONCURRENCY = Number(process.env.SOLO_AUDIO_CONCURRENCY ?? 2);
if (!Number.isInteger(CONCURRENCY) || CONCURRENCY < 1 || CONCURRENCY > 16) throw new Error('SOLO_AUDIO_CONCURRENCY must be an integer from 1 to 16.');

const fail = (message) => { console.error(`gen-audio: ${message}`); process.exit(1); };

if (process.platform !== 'darwin') fail('this script needs macOS (`say` and `afconvert`); run it on a Mac.');
let installed = '';
try { installed = execFileSync('say', ['-v', '?'], { encoding: 'utf8' }); } catch { fail('`say` is not available.'); }

/** Same split as the app (SpeechProvider.speechItems): items separated by `|`, trimmed, non-empty. */
const items = (text) => String(text).split('|').map((item) => item.trim()).filter(Boolean);

const examWriting = new Set(pack.tests?.flatMap(test => test.exam?.selfScoredWriting ?? []));
const wanted = new Map(); // key -> { lang, text, listening }
const add = (lang, text, listening = false) => {
  for (const item of items(text)) {
    const key = audioKey(lang, item);
    const normalized = item.normalize('NFC').replace(/\s+/gu, ' ');
    wanted.set(key, { lang, text: normalized, listening: listening || wanted.get(key)?.listening === true });
  }
};

(function walk(value) {
  if (Array.isArray(value)) return value.forEach(walk);
  if (value === null || typeof value !== 'object') return;
  if (typeof value.passage === 'string' && !value.stimulus && !examWriting.has(value.id)) add(DEFAULT_LANG, value.passage, true);
  if (value.kind === 'narration' && Array.isArray(value.segments)) for (const s of value.segments) add(s.lang, s.text);
  else if (value.kind === 'visual' && Array.isArray(value.choices)) for (const choice of value.choices) add(DEFAULT_LANG, choice.sample);
  else if (value.kind === 'example' && typeof value.text === 'string') {
    add(DEFAULT_LANG, typeof value.speak === 'string' && value.speak ? value.speak : value.text);
  } else if (value.kind === 'audio' && typeof value.text === 'string') add(value.lang ?? DEFAULT_LANG, value.text, true);
  for (const [key, child] of Object.entries(value)) if (key !== 'segments') walk(child);
})({ lessons: pack.lessons, assessments: pack.assessments, placement: pack.placement, tests: pack.tests });

for (const word of pack.vocab ?? []) {
  add(DEFAULT_LANG, word.headword);
  for (const example of word.examples ?? []) if (typeof example.text === 'string') add(DEFAULT_LANG, example.text);
}

const authoredHeadwords = new Set(pack.vocab.map((word) => word.headword));
// Provide device-independent playback for the common beginner words first.
for (const word of vocabularyBank.words.filter((word) => word.levelCode === 'dictionary-basic' && !authoredHeadwords.has(word.headword)).slice(0, 250)) {
  add(DEFAULT_LANG, word.headword, true);
}

for (const { lang, listening } of wanted.values()) {
  const config = profileFor(lang, listening);
  if (!config) fail(`no voice configured for language ${lang}.`);
  if (config.engine==='say'&&!new RegExp(`^${config.voice}\\s`, 'mu').test(installed)) fail(`macOS voice "${config.voice}" (${lang}) is not installed. Add it in System Settings > Accessibility > Spoken Content > System voice > Manage Voices, then re-run.`);
}


mkdirSync(OUT, { recursive: true });
let profiles={};
try{const cached=JSON.parse(readFileSync(PROFILE_FILE,'utf8'));if(cached.version===1&&cached.profiles&&typeof cached.profiles==='object'&&!Array.isArray(cached.profiles))profiles=cached.profiles;}catch{}
const todo = [...wanted].filter(([key,{lang,listening}]) => needsGeneration(existsSync(join(OUT, `${key}.m4a`)),profiles[key],profileFor(lang,listening)));
if (todo.some(([, item]) => profileFor(item.lang, item.listening).engine === 'edge')) {
  try{execFileSync(EDGE_TTS,['--version'],{stdio:'ignore',timeout:10000});}catch{fail('Install edge-tts==7.4.1 in a Python environment, then set SOLO_EDGE_TTS to its executable.');}
}
const saveProfiles=()=>{const staged=PROFILE_FILE+'.tmp';writeFileSync(staged,JSON.stringify({version:1,profiles}));renameSync(staged,PROFILE_FILE);};
let made = 0;
let failed = 0;
let next = 0;
let koreanTail=Promise.resolve();

async function worker() {
  while (next < todo.length) {
    const [key, { lang, text, listening }] = todo[next++];
    const profile=profileFor(lang,listening),{voice,rate}=profile;
    const target = join(OUT, `${key}.m4a`);
    try {
      const produce=()=>replaceSpeechFile(target,async(staged,work)=>{
        const raw=join(work,profile.engine==='edge'?'speech.mp3':'speech.aiff');
        if(profile.engine==='edge'){
          const input=join(work,'speech.txt');writeFileSync(input,text,'utf8');
          const args=['--voice',voice,`--rate=${rate}`,`--pitch=${profile.pitch}`,`--volume=${profile.volume}`,'--file',input,'--write-media',raw];
          try{await run(EDGE_TTS,args);}catch{await delay(2000);await run(EDGE_TTS,args);}
        }
        else await run('say',['-v',voice,'-r',String(rate),'-o',raw,'--',text]);
        await run('afconvert',['-f','m4af','-d','aac','-b','64000',raw,staged]);
      });
      if(profile.engine==='say'){const job=koreanTail.then(produce);koreanTail=job.catch(()=>{});await job;}else await produce();
      profiles[key]=profileKey(profile);
      made++;
      if(made%10===0){saveProfiles();console.log(`gen-audio: ${made}/${todo.length} updated (${voice}).`);}
    } catch (error) {
      failed++;
      console.error(`gen-audio: failed for ${lang} "${text.slice(0, 40)}": ${String(error.message).slice(0,500)}`);
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
saveProfiles();

const bytes = [...wanted.keys()].reduce((sum, key) => sum + (existsSync(join(OUT, `${key}.m4a`)) ? statSync(join(OUT, `${key}.m4a`)).size : 0), 0);
console.log(`gen-audio: ${wanted.size} unique texts, ${made} generated, ${wanted.size - todo.length} skipped (existing), ${failed} failed; ${(bytes / 1024).toFixed(0)} KiB total.`);
if (failed > 0) process.exit(1);
