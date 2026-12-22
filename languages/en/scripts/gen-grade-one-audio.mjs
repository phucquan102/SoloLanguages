import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { audioKey } from '@solo/core';
import { primaryGrades } from '../src/grade-one.ts';

const run = promisify(execFile);
const directory = fileURLToPath(new URL('../audio/', import.meta.url));
const voice = 'en-GB-SoniaNeural';
const clipByKey = new Map(primaryGrades.flat().flatMap(({ cards }) => cards.flatMap(({ vocab }) =>
  [vocab.headword, ...vocab.examples.map(({ text }) => text)].map(text => [audioKey('en-GB', text), text]))));
const queue = clipByKey.entries();
const edge = process.env.SOLO_EDGE_TTS ?? 'edge-tts';
const length = 6;
let failures = 0;
await mkdir(directory, { recursive: true });

await Promise.all(Array.from({ length }, async () => {
  for (const [key, text] of queue) {
    const target = join(directory, key + '.m4a');
    if ((await stat(target).catch(error => { if (error.code !== 'ENOENT') throw error; }))?.size > 256) continue;
    const work = await mkdtemp(join(directory, '.grade-one-'));
    try {
      const input = join(work, 'speech.txt'), raw = join(work, 'speech.mp3'), output = join(work, 'speech.m4a');
      await writeFile(input, text);
      const args = ['--voice', voice, '--rate=-10%', '--file', input, '--write-media', raw];
      try { await run(edge, args, { timeout: 25_000 }); }
      catch { await delay(800); await run(edge, args, { timeout: 25_000 }); }
      await run('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', raw, output], { timeout: 15_000 });
      if ((await stat(output)).size <= 256) throw new Error('Empty audio');
      await rename(output, target);
    } catch {
      failures++;
      console.error('Could not generate:', text);
    } finally {
      await rm(work, { recursive: true, force: true });
    }
  }
}));
console.log(`${clipByKey.size - failures}/${clipByKey.size} English clips available`);
if (failures > 0) process.exitCode = 1;
