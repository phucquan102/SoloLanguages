#!/usr/bin/env node
import { createReadStream, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';
import { audioKey } from '@solo/core';
import pack from '../src/content/index.ts';
import { vocabularyBank } from '../src/content/bank/index.ts';
import { profileFor } from './speech-files.mjs';

const lang = 'ko-KR';
const directory = fileURLToPath(new URL('../audio/', import.meta.url));
const script = fileURLToPath(new URL('./synthesize-dictionary.py', import.meta.url));
const python = process.env.SOLO_AUDIO_PYTHON ?? 'python3';
const authored = new Set(pack.vocab.map((word) => word.headword.normalize('NFC')));
const words = vocabularyBank.words.filter((word) => !authored.has(word.headword.normalize('NFC')))
  .map(({ headword }) => ({ key: audioKey(lang, headword), text: headword }));
if (words.length === 0 || new Set(words.map(({ key }) => key)).size !== words.length) {
  throw new Error('The dictionary must have unique audio keys');
}

async function missingFiles() {
  const missing = [];
  for (const word of words) {
    const path = join(directory, `${word.key}.m4a`);
    if (!existsSync(path) || !statSync(path).isFile() || statSync(path).size < 256) {
      missing.push(word);
      continue;
    }
    const stream = createReadStream(path, { start: 4, end: 7 });
    let signature = '';
    for await (const part of stream) signature += part.toString('ascii');
    if (signature !== 'ftyp') missing.push(word);
  }
  return missing;
}

const checkOnly = process.argv.slice(2).includes('--check');
let missing = await missingFiles();
if (checkOnly || missing.length === 0) {
  console.log(`Dictionary audio: ${words.length - missing.length}/${words.length} files verified.`);
  if (missing.length > 0) process.exitCode = 1;
} else {
  if (process.platform !== 'darwin') throw new Error('Dictionary synthesis uses macOS afconvert');
  console.log(`Dictionary audio: generating ${missing.length} of ${words.length} headwords.`);
  const payload = JSON.stringify({ directory, voice: profileFor(lang, true), words: missing });
  const task = spawn(python, [script], { stdio: ['pipe', 'inherit', 'inherit'] });
  task.stdin.on('error', (error) => { if (error.code !== 'EPIPE') console.error(error.message); });
  task.stdin.end(payload);
  const [code] = await once(task, 'exit');
  missing = await missingFiles();
  console.log(`Dictionary audio: ${words.length - missing.length}/${words.length} files verified.`);
  if (code !== 0 || missing.length > 0) process.exitCode = 1;
}
