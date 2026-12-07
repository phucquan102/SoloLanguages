#!/usr/bin/env node
// Generates the speech files the web app plays: languages/ko/audio/<audioKey>.m4a (macOS `say` + `afconvert`).
// Collects every narration segment, example `speak` item, listening stimulus and vocabulary headword/example.
// Existing files are skipped. Output is git-ignored; regenerate locally with `npm run audio -w @solo/lang-ko`.
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { audioKey } from '@solo/core';
import pack from '../src/content/index.ts';

const execAsync = promisify(execFile);
// A stalled system voice must not leave generation running indefinitely.
const run = (file, args) => execAsync(file, args, { timeout: 120_000, killSignal: 'SIGKILL' });
const OUT = fileURLToPath(new URL('../audio/', import.meta.url));
const VOICES = { vi: { voice: 'Linh', rate: 170 }, ko: { voice: 'Yuna', rate: 150 } };
const DEFAULT_LANG = 'ko-KR';
// macOS voices can stall when several say processes run together.
const CONCURRENCY = Number(process.env.SOLO_AUDIO_CONCURRENCY ?? 1);
if (!Number.isInteger(CONCURRENCY) || CONCURRENCY < 1 || CONCURRENCY > 8) throw new Error('SOLO_AUDIO_CONCURRENCY must be an integer from 1 to 8.');

const fail = (message) => { console.error(`gen-audio: ${message}`); process.exit(1); };

if (process.platform !== 'darwin') fail('this script needs macOS (`say` and `afconvert`); run it on a Mac.');
let installed = '';
try { installed = execFileSync('say', ['-v', '?'], { encoding: 'utf8' }); } catch { fail('`say` is not available.'); }

/** Same split as the app (SpeechProvider.speechItems): items separated by `|`, trimmed, non-empty. */
const items = (text) => String(text).split('|').map((item) => item.trim()).filter(Boolean);

const wanted = new Map(); // key -> { lang, text }
const add = (lang, text) => {
  for (const item of items(text)) wanted.set(audioKey(lang, item), { lang, text: item.normalize('NFC').replace(/\s+/gu, ' ') });
};

(function walk(value) {
  if (Array.isArray(value)) return value.forEach(walk);
  if (value === null || typeof value !== 'object') return;
  if (value.kind === 'narration' && Array.isArray(value.segments)) for (const s of value.segments) add(s.lang, s.text);
  else if (value.kind === 'example' && typeof value.text === 'string') {
    add(DEFAULT_LANG, typeof value.speak === 'string' && value.speak ? value.speak : value.text);
  } else if (value.kind === 'audio' && typeof value.text === 'string') add(value.lang ?? DEFAULT_LANG, value.text);
  for (const [key, child] of Object.entries(value)) if (key !== 'segments') walk(child);
})({ lessons: pack.lessons, assessments: pack.assessments, placement: pack.placement, tests: pack.tests });

for (const word of pack.vocab ?? []) {
  add(DEFAULT_LANG, word.headword);
  for (const example of word.examples ?? []) if (typeof example.text === 'string') add(DEFAULT_LANG, example.text);
}

const voiceFor = (lang) => VOICES[lang.split('-')[0].toLowerCase()];
for (const { lang } of wanted.values()) {
  const config = voiceFor(lang);
  if (!config) fail(`no voice configured for language ${lang}.`);
  if (!new RegExp(`^${config.voice}\\s`, 'mu').test(installed)) fail(`macOS voice "${config.voice}" (${lang}) is not installed. Add it in System Settings > Accessibility > Spoken Content > System voice > Manage Voices, then re-run.`);
}

mkdirSync(OUT, { recursive: true });
const todo = [...wanted].filter(([key]) => !existsSync(join(OUT, `${key}.m4a`)));
const tmp = mkdtempSync(join(tmpdir(), 'solo-audio-'));
let made = 0;
let failed = 0;
let next = 0;

async function worker() {
  while (next < todo.length) {
    const [key, { lang, text }] = todo[next++];
    const { voice, rate } = voiceFor(lang);
    const aiff = join(tmp, `${key}.aiff`);
    const target = join(OUT, `${key}.m4a`);
    try {
      await run('say', ['-v', voice, '-r', String(rate), '-o', aiff, '--', text]);
      await run('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', aiff, target]);
      made++;
    } catch (error) {
      failed++;
      console.error(`gen-audio: failed for ${lang} "${text.slice(0, 40)}": ${error.message}`);
      rmSync(target, { force: true });
    } finally {
      rmSync(aiff, { force: true });
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
rmSync(tmp, { recursive: true, force: true });

const bytes = [...wanted.keys()].reduce((sum, key) => sum + (existsSync(join(OUT, `${key}.m4a`)) ? statSync(join(OUT, `${key}.m4a`)).size : 0), 0);
console.log(`gen-audio: ${wanted.size} unique texts, ${made} generated, ${wanted.size - todo.length} skipped (existing), ${failed} failed; ${(bytes / 1024).toFixed(0)} KiB total.`);
if (failed > 0) process.exit(1);
