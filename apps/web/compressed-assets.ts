import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants, gzip } from 'node:zlib';
import type { Plugin } from 'vite';

const brotli = promisify(brotliCompress);
const gzipFile = promisify(gzip);

/** Build lossless representations once. The server only opens and streams them. */
export function compressedAssets(): Plugin {
  const textAsset = /\.(?:css|js|json|svg|txt|xml)$/u;
  return {
    name: 'solo-compressed-assets',
    apply: 'build',
    writeBundle: {
      order: 'post',
      async handler({ dir }) {
        if (!dir) return;
        const out = resolve(dir);
        const entries = await readdir(join(out, 'assets'), { recursive: true });
        const pages = (await readdir(out)).filter((name) => name.endsWith('.html')).map((name) => join(out, name));
        const files = [...pages, ...entries.filter((name) => textAsset.test(name)).map((name) => join(out, 'assets', name))];
        for (let i = 0; i < files.length; i += 8) {
          await Promise.all(files.slice(i, i + 8).map(async (file) => {
            const source = await readFile(file);
            if (source.length < 1024) return;
            const [br, gz] = await Promise.all([
              brotli(source, { params: { [constants.BROTLI_PARAM_QUALITY]: 8 } }),
              gzipFile(source, { level: 9 }),
            ]);
            await Promise.all([
              br.length < source.length ? writeFile(`${file}.br`, br) : undefined,
              gz.length < source.length ? writeFile(`${file}.gz`, gz) : undefined,
            ]);
          }));
        }
      },
    },
  };
}
