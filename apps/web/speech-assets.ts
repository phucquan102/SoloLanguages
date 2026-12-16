import { createHash } from 'node:crypto';
import { createReadStream, readdirSync } from 'node:fs';
import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin, ResolvedConfig } from 'vite';

const languages = fileURLToPath(new URL('../../languages/', import.meta.url));

function findAudio(): Map<string, string> {
  const files = new Map<string, string>();
  for (const language of readdirSync(languages, { withFileTypes: true })) {
    if (!language.isDirectory()) continue;
    const folder = resolve(languages, language.name, 'audio');
    let entries;
    try { entries = readdirSync(folder, { withFileTypes: true }); }
    catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue; throw error; }
    for (const entry of entries) {
      const key = /^([0-9a-f]{16})\.m4a$/u.exec(entry.name)?.[1];
      if (!key || !entry.isFile()) continue;
      if (files.has(key)) throw new Error(`Duplicate speech file ${entry.name}`);
      files.set(key, resolve(folder, entry.name));
    }
  }
  return files;
}

/** Expose versioned audio lazily by text key, without bundling thousands of individual asset imports. */
export function speechAssets(): Plugin {
  let files: Map<string, string>;
  let prefix: string;
  let indexPath: string;
  let index: Buffer;
  let config: ResolvedConfig;
  return {
    name: 'solo-speech-assets',
    async config(_options, { command }) {
      files = findAudio();
      const keys = [...files.keys()].sort();
      let version = 'dev';
      if (command === 'build' && keys.length > 0) {
        const hash = createHash('sha256');
        for (const key of keys) {
          hash.update(key);
          const contents = createHash('sha256');
          for await (const part of createReadStream(files.get(key)!)) contents.update(part);
          hash.update(contents.digest());
        }
        version = hash.digest('hex').slice(0, 16);
      }
      prefix = `/audio/${version}/`;
      index = Buffer.from(keys.join(''), 'hex');
      indexPath = command === 'build' ? `/assets/speech-index-${version.slice(0, 8)}.bin` : '/audio/dev/index.bin';
      return { define: {
        __SOLO_SPEECH_INDEX__: JSON.stringify(index.length ? indexPath : ''),
        __SOLO_SPEECH_PREFIX__: JSON.stringify(prefix),
      } };
    },
    configResolved(resolved) { config = resolved; },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === indexPath) {
          res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store' }).end(index);
          return;
        }
        const key = /^\/audio\/dev\/([0-9a-f]{16})\.m4a$/u.exec(req.url ?? '')?.[1];
        const file = key ? files.get(key) : undefined;
        if (!file) { next(); return; }
        // Vite's own file server handles audio MIME types and Range requests.
        res.writeHead(307, { Location: `/@fs${file}`, 'Cache-Control': 'no-cache' }).end();
      });
    },
    generateBundle() {
      if (index.length) this.emitFile({ type: 'asset', fileName: indexPath.slice(1), source: index });
    },
    async writeBundle() {
      if (files.size === 0) return;
      const output = resolve(config.root, config.build.outDir, prefix.slice(1));
      await mkdir(output, { recursive: true });
      const entries = [...files];
      for (let first = 0; first < entries.length; first += 32) {
        await Promise.all(entries.slice(first, first + 32).map(([key, file]) => copyFile(file, resolve(output, `${key}.m4a`))));
      }
    },
  };
}
