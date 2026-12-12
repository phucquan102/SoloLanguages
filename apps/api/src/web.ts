import { lstatSync, realpathSync } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { mount } from 'hono/mount';
import { secureHeaders } from 'hono/secure-headers';
import type { createApp } from './app.ts';

// Keep these history paths aligned with the browser router.
const courseRoute = /^\/learn\/[a-z]{2,3}\/[a-z0-9][a-z0-9:_-]*(?:\/(?:placement|roadmap|skills|vocabulary|review|listening|errors|tests|progress|settings)|\/(?:day|quest|test)\/[a-z0-9][a-z0-9:_-]*)?\/?$/iu;
const publicAsset = /^\/(?:assets|audio)\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.[a-z0-9]+$/iu;
const hashedAsset = /^\/assets\/.*-[\w-]{8}\.[a-z0-9]+$/iu;

const versionedSpeech = /^\/audio\/[a-f0-9]{16}\/[a-f0-9]{16}\.m4a$/u;

function isHistoryPath(path: string) {
  // Colons are encoded by the browser when it constructs day, quest and test URLs.
  const route = path.replace(/%3a/giu, ':');
  return route === '/' || route === '/courses' || route === '/courses/'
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
  const index = serveStatic({ root, path: 'index.html' });
  const asset = serveStatic({ root });

  app.get('*', async (c, next) => {
    const path = c.req.path;
    if (isHistoryPath(path)) {
      c.header('Cache-Control', 'no-cache');
      return index(c, next);
    }
    if (!publicAsset.test(path)) return c.notFound();

    // Serve regular files from the build. A symlink could point outside it.
    const file = join(root, path);
    const existing = await realpath(file).catch(() => undefined);
    if (existing !== file || !(await stat(file).catch(() => undefined))?.isFile()) return c.notFound();
    const response = await asset(c, next);
    if (response) {
      if (file.endsWith('.m4a')) response.headers.set('Content-Type', 'audio/mp4');
      response.headers.set('Cache-Control', (hashedAsset.test(path) || versionedSpeech.test(path)) ? 'public, max-age=31536000, immutable' : 'no-cache');
    }
    return response;
  });
  return app;
}
