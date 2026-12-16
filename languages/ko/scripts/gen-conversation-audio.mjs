import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { audioKey } from '@solo/core';
import { profileFor, replaceSpeechFile } from './speech-files.mjs';
import sentences from '../src/conversations/sentences.json' with { type: 'json' };

const lang = 'ko-KR';
const directory = fileURLToPath(new URL('../audio/', import.meta.url));
const run = promisify(execFile);
const clips = new Map(sentences.map(({ text, speak }) => {
  const utterance = speak ?? text;
  return [join(directory, `${audioKey(lang, utterance)}.m4a`), utterance];
}));
const missing = [...clips].filter(([file]) => !existsSync(file) || statSync(file).size < 256);

if (process.argv.includes('--check')) {
  console.log(`Conversation audio: ${clips.size - missing.length}/${clips.size} available`);
  process.exitCode = missing.length ? 1 : 0;
} else if (missing.length) {
  if (process.platform !== 'darwin') throw new Error('Conversation synthesis uses macOS say and afconvert.');
  mkdirSync(directory, { recursive: true });
  const voice = profileFor(lang);
  console.log(`Generating ${missing.length} missing clips with ${voice.voice}`);
  const timeout = { timeout: 20000, killSignal: 'SIGKILL' };
  let finished = 0;
  async function generate([file, text]) {
    await replaceSpeechFile(file, async (staged, work) => {
      const raw = join(work, 'speech.aiff');
      await run('say', ['-v', voice.voice, '-r', String(voice.rate), '-o', raw, '--', text], timeout);
      await run('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', raw, staged], timeout);
    });
    finished++;
    if (finished % 100 === 0 || finished === missing.length) console.log(`Conversation audio: ${finished}/${missing.length} generated`);
  }
  const queue = missing.values();
  const retry = [];
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (const clip of queue) {
      try { await generate(clip); }
      catch { retry.push(clip); }
    }
  }));
  // If concurrent requests time out, let the system voice recover and retry them individually.
  for (const clip of retry) await generate(clip);
} else {
  console.log(`Conversation audio: all ${clips.size} files already exist`);
}
