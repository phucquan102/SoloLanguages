import { createHash } from 'node:crypto';
import { createReadStream, lstatSync, readFileSync, realpathSync } from 'node:fs';
import { lstat, realpath } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { Readable } from 'node:stream';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { mount } from 'hono/mount';
import { secureHeaders } from 'hono/secure-headers';
import { parseAccept } from 'hono/utils/accept';
import { getMimeType } from 'hono/utils/mime';
import type { createApp } from './app.ts';

// Keep these history paths aligned with the browser router.
const courseRoute = /^\/learn\/[a-z]{2,3}\/[a-z0-9][a-z0-9:_-]*(?:\/(?:placement|roadmap|skills|vocabulary|practice|review|listening|conversation|errors|tests|progress|settings|feedback)|\/(?:day|quest|test|mock-exam)\/[a-z0-9][a-z0-9:_-]*)?\/?$/iu;
const publicPages = new Map([['/', 'landing.html'], ['/terms', 'terms.html'], ['/privacy', 'privacy.html']]);
const publicAsset = /^\/(?:assets|audio)\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.[a-z0-9]+$/iu;
const hashedAsset = /^\/assets\/.*-[\w-]{8}\.[a-z0-9]+$/iu;

const versionedSpeech = /^\/audio\/[a-f0-9]{16}\/[a-f0-9]{16}\.m4a$/u;
const immutable = 'public, max-age=31536000, immutable';
const compressible = /\.(?:html|css|js|json|svg|txt|xml)$/u;
const encodings = [{ name: 'br', suffix: '.br' }, { name: 'gzip', suffix: '.gz' }] as const;

const weak = (tag: string) => tag.replace(/^W\//u, '');
const fileInfo = (file: string) => lstat(file).catch(() => undefined);

function isHistoryPath(path: string) {
  // Colons are encoded by the browser when it constructs day, quest and test URLs.
  const route = path.replace(/%3a/giu, ':');
  return route === '/' || route === '/app' || route === '/app/' || route === '/courses' || route === '/courses/'
    || route === '/admin' || route === '/admin/' || courseRoute.test(route);
}

function resolveWebRoot(webRoot: string) {
  try {
    const root = realpathSync(webRoot);
    if (lstatSync(join(root, 'index.html')).isFile()) return root;
  } catch {
    // Missing or unreadable build.
  }
  throw new Error('WEB_ROOT must point to a built frontend directory containing index.html');
}

export function createWebApp(api: ReturnType<typeof createApp>, webRoot: string) {
  const root = resolveWebRoot(webRoot);
  const app = new Hono();
  app.all('/api/*', mount(api.fetch));
  app.all('/v1/*', mount(api.fetch, { replaceRequest: false }));
  app.all('/health/*', mount(api.fetch, { replaceRequest: false }));

  app.use(secureHeaders());
  app.notFound((c) => {
    c.header('Cache-Control', 'no-store');
    return c.text('404 Not Found', 404);
  });
  const pageTags = new Map(['index.html', ...publicPages.values()].flatMap((name) => {
    const path = join(root, name);
    return lstatSync(path, { throwIfNoEntry: false })?.isFile()
      ? [[name, createHash('sha256').update(readFileSync(path)).digest('base64url')] as const] : [];
  }));
  const range = serveStatic({ root });

  app.get('*', async (c, next) => {
    const path = c.req.path;
    const publicPage = publicPages.get(path.replace(/(?<=.)\/$/u, ''));
    const page = publicPage && pageTags.has(publicPage) ? publicPage : isHistoryPath(path) ? 'index.html' : undefined;
    if (!page && (!publicAsset.test(path) || /\.(?:br|gz)$/iu.test(path))) return c.notFound();

    const file = join(root, page ?? path);
    const [existing, original] = await Promise.all([realpath(file).catch(() => undefined), fileInfo(file)]);
    if (existing !== file || !original?.isFile()) return c.notFound();

    const versioned = hashedAsset.test(path) || versionedSpeech.test(path);
    const tag = page ? pageTags.get(page)! : versioned ? path : `${original.size}-${original.mtimeMs}`;
    const validator = versioned ? `"${tag}"` : `W/"${tag}"`;
    const ifRange = c.req.header('If-Range');
    const acceptsRange = !page && c.req.method === 'GET' && c.req.header('Range')
      && (!ifRange || (ifRange === validator && versioned) || ifRange === original.mtime.toUTCString());
    let selected = { file, size: original.size, encoding: undefined as string | undefined };
    if (compressible.test(file)) {
      c.header('Vary', 'Accept-Encoding', { append: true });
      const accepted = parseAccept(c.req.header('Accept-Encoding')?.toLowerCase() ?? '');
      const weight = (name: string) => accepted.find(({ type }) => type === name)?.q;
      const wildcard = weight('*');
      const identity = weight('identity') ?? (wildcard === 0 ? 0 : undefined);
      const quality = (name: string) => weight(name) ?? wildcard ?? 0;
      if (!acceptsRange || identity === 0) {
        const ranked = [...encodings].sort((first, second) => quality(second.name) - quality(first.name));
        for (const { name, suffix } of ranked) {
          if (quality(name) === 0 || quality(name) < (identity ?? 0)) continue;
          const candidate = file + suffix;
          const info = await fileInfo(candidate);
          if (!info?.isFile()) continue;
          selected = { file: candidate, size: info.size, encoding: name };
          break;
        }
        if (!selected.encoding && identity === 0) {
          c.header('Cache-Control', 'no-store');
          return c.body(null, 406);
        }
      }
    }
    const etag = selected.encoding ? `W/"${tag}-${selected.encoding}"` : validator;
    c.header('ETag', etag);
    c.header('Cache-Control', versioned ? immutable : 'no-cache');
    if (!versioned) c.header('CDN-Cache-Control', 'no-store');
    const requested = c.req.header('If-None-Match');
    if (requested?.split(',').some((value) => value.trim() === '*' || weak(value.trim()) === weak(etag))) return c.body(null, 304);

    const type = extname(file) === '.m4a' ? 'audio/mp4' : getMimeType(file) ?? 'application/octet-stream';
    if (acceptsRange && !selected.encoding) {
      const response = await range(c, next);
      if (response) response.headers.set('Content-Type', type);
      return response;
    }
    c.header('Content-Type', type);
    if (selected.encoding) c.header('Content-Encoding', selected.encoding);
    else c.header('Accept-Ranges', 'bytes');
    c.header('Content-Length', String(selected.size));
    c.header('Last-Modified', original.mtime.toUTCString());
    if (c.req.method === 'HEAD') return c.body(null, 200);
    return c.body(Readable.toWeb(createReadStream(selected.file)) as ReadableStream<Uint8Array>);
  });
  return app;
}
