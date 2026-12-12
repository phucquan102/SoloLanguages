import { once } from 'node:events';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve } from '@hono/node-server';
import { getConnInfo } from '@hono/node-server/conninfo';
import type { Context } from 'hono';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { parseEnv } from '../src/env.ts';
import { createWebApp } from '../src/web.ts';
import { memoryRepository } from './fixtures/repository.ts';

const shell = '<!doctype html><main>SoloLanguages</main>';
const origin = 'https://solo.example.com';
const createApi = (clientAddress?: (c: Context) => string) => createApp({
  env: parseEnv({ NODE_ENV: 'production', CORS_ORIGIN: origin, DATABASE_URL: 'postgres://test@localhost/test' }),
  courses: [], repository: memoryRepository(), now: () => new Date('2026-12-07T12:00:00Z'), ping: async () => {},
  ...(clientAddress ? { clientAddress } : {}),
});

describe('same-origin web and API', () => {
  let fixture: string;
  let dist: string;
  let app: ReturnType<typeof createWebApp>;

  beforeAll(async () => {
    fixture = await mkdtemp(join(tmpdir(), 'solo-web-'));
    dist = join(fixture, 'dist');
    await mkdir(join(dist, 'assets'), { recursive: true });
    await mkdir(join(dist, 'audio', 'ko'), { recursive: true });
    await mkdir(join(dist, 'audio', '1234567890abcdef'));
    await Promise.all([
      writeFile(join(dist, 'index.html'), shell),
      writeFile(join(dist, 'assets', 'index-A1b2_c-3.js'), 'export {};'),
      writeFile(join(dist, 'assets', 'index-G6c3-d9_.css'), 'body { color: black; }'),
      writeFile(join(dist, 'assets', 'example-C1a2_p-3.m4a'), 'sound'),
      writeFile(join(dist, 'audio', 'ko', 'example.m4a'), 'sound'),
      writeFile(join(dist, 'audio', '1234567890abcdef', '1234567890abcdef.m4a'), 'sound'),
      writeFile(join(dist, '.env'), 'private config'),
      writeFile(join(dist, 'assets', '.env'), 'private config'),
      writeFile(join(fixture, 'outside.txt'), 'outside dist'),
    ]);
    await symlink(join(fixture, 'outside.txt'), join(dist, 'assets', 'outside.txt'));
    app = createWebApp(createApi(), dist);
  });

  afterAll(async () => {
    if (fixture) await rm(fixture, { recursive: true, force: true });
  });

  it('serves the app on its public routes and keeps the shell revalidatable', async () => {
    for (const path of ['/', '/courses', '/admin', '/admin/', '/learn/ko/topik1', '/learn/ko/topik1/review', '/learn/ko/topik/placement', '/learn/ko/topik1/day/ko%3Aday%3A1', '/learn/ko/topik1/quest/ko%3Aquest%3A1', '/learn/ko/topik1/test/ko%3Atest%3A1']) {
      const response = await app.request(path);
      expect(response.status, path).toBe(200);
      expect(response.headers.get('content-type')).toMatch(/^text\/html/u);
      expect(response.headers.get('cache-control')).toBe('no-cache');
      expect(response.headers.get('x-content-type-options')).toBe('nosniff');
      expect(await response.text()).toBe(shell);
    }
    const head = await app.request('/learn/ko/topik/placement', { method: 'HEAD' });
    expect(head.status).toBe(200);
    expect(head.headers.get('content-length')).toBe(String(Buffer.byteLength(shell)));
    expect(await head.text()).toBe('');
  });

  it('serves typed assets, HEAD metadata and partial audio with appropriate caching', async () => {
    const script = await app.request('/assets/index-A1b2_c-3.js', { method: 'HEAD' });
    expect(script.status).toBe(200);
    expect(script.headers.get('content-type')).toMatch(/javascript/u);
    expect(script.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    expect(script.headers.get('content-length')).toBe('10');
    expect(await script.text()).toBe('');

    const css = await app.request('/assets/index-G6c3-d9_.css');
    expect(css.status).toBe(200);
    expect(css.headers.get('content-type')).toMatch(/^text\/css/u);
    expect(await css.text()).toBe('body { color: black; }');

    const bundled = await app.request('/assets/example-C1a2_p-3.m4a', { headers: { Range: 'bytes=1-3' } });
    expect(bundled.status).toBe(206);
    expect(bundled.headers.get('content-type')).toBe('audio/mp4');
    expect(bundled.headers.get('content-range')).toBe('bytes 1-3/5');
    expect(bundled.headers.get('cache-control')).toContain('immutable');
    expect(await bundled.text()).toBe('oun');

    const audio = await app.request('/audio/ko/example.m4a');
    expect(audio.status).toBe(200);
    expect(audio.headers.get('content-type')).toBe('audio/mp4');
    expect(audio.headers.get('cache-control')).toBe('no-cache');
    expect(await audio.text()).toBe('sound');

    const versioned = await app.request('/audio/1234567890abcdef/1234567890abcdef.m4a', { headers: { Range: 'bytes=1-3' } });
    expect(versioned.status).toBe(206);
    expect(versioned.headers.get('cache-control')).toContain('immutable');
    expect(await versioned.text()).toBe('oun');
  });

  it('returns 404 for missing assets, unrecognized routes and nonpublic files', async () => {
    for (const path of ['/assets/missing.js', '/assets', '/audio/ko/missing.m4a', '/courses/other', '/admin/other', '/learn/ko/topik1/unknown', '/learn/ko/topik1/missing.js', '/.env', '/assets/.env', '/assets/outside.txt', '/assets/%2e%2e%2f.env', '/assets/%2e%2e%5c.env']) {
      const response = await app.request(path);
      expect(response.status, path).toBe(404);
      expect(await response.text()).toBe('404 Not Found');
    }
    expect((await app.request('/courses', { method: 'POST' })).status).toBe(404);
    expect((await app.request('/assets/missing.js', { method: 'HEAD' })).body).toBeNull();
  });

  it('serves API paths as JSON, including API errors and both health routes', async () => {
    const quiet = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      for (const path of ['/health', '/api/health']) {
        const health = await app.request(path);
        expect(health.status, path).toBe(200);
        expect(await health.json()).toEqual({ status: 'ok' });
      }
      for (const path of ['/health/ready', '/api/health/ready']) {
        const health = await app.request(path);
        expect(health.status, path).toBe(200);
        expect(await health.json()).toEqual({ status: 'ready' });
      }
      for (const path of ['/v1/courses', '/api/v1/courses']) {
        const response = await app.request(path);
        expect(response.status, path).toBe(200);
        expect(response.headers.get('cache-control')).toBe('no-store');
        expect(await response.json()).toEqual({ courses: [] });
      }
      for (const path of ['/api', '/api/missing', '/api/courses', '/health/missing']) {
        const missing = await app.request(path);
        expect(missing.status, path).toBe(404);
        expect(missing.headers.get('content-type')).toMatch(/^application\/json/u);
        expect(await missing.json()).toMatchObject({ error: { code: 'not_found', requestId: expect.any(String) } });
      }
    } finally {
      quiet.mockRestore();
    }
  });

  it('preserves POST bodies, origin checks, session cookies and Node transport bindings', async () => {
    const quiet = vi.spyOn(console, 'log').mockImplementation(() => {});
    const clientAddress = vi.fn((c: Context) => getConnInfo(c).remote.address ?? 'unknown');
    const web = createWebApp(createApi(clientAddress), dist);
    const server = serve({ fetch: web.fetch, hostname: '127.0.0.1', port: 0 });
    try {
      await once(server, 'listening');
      const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
      const registration = { email: 'learner@example.com', password: 'strong-password-123', displayName: 'Minh' };
      const register = (requestOrigin: string) => fetch(`${base}/api/v1/auth/register`, {
        method: 'POST', body: JSON.stringify(registration), headers: { Origin: requestOrigin, 'Content-Type': 'application/json' },
      });
      const blocked = await register('https://other.example.com');
      expect(blocked.status).toBe(403);
      expect(await blocked.json()).toMatchObject({ error: { code: 'origin_forbidden' } });
      expect(clientAddress).not.toHaveBeenCalled();

      const signedIn = await register(origin);
      expect(signedIn.status).toBe(201);
      expect(await signedIn.json()).toMatchObject({ user: { email: registration.email }, profile: { data: { displayName: registration.displayName } } });
      expect(clientAddress).toHaveReturnedWith('127.0.0.1');
      expect(signedIn.headers.get('access-control-allow-origin')).toBe(origin);
      expect(signedIn.headers.get('cache-control')).toBe('no-store');
      const cookie = signedIn.headers.get('set-cookie') ?? '';
      expect(cookie).toMatch(/^__Host-solo-session=[\w-]{43};/u);
      expect(cookie).toContain('Path=/');
      expect(cookie).toContain('HttpOnly');
      expect(cookie).toContain('Secure');
      expect(cookie).toContain('SameSite=Lax');
      expect(cookie).not.toContain('Domain');

      const headers = { Cookie: cookie.split(';')[0]! };
      const me = await fetch(`${base}/api/v1/me`, { headers });
      expect(me.status).toBe(200);
      expect(await me.json()).toMatchObject({ user: { email: registration.email } });
      const missing = await fetch(`${base}/api/v1/missing`, { headers });
      expect(missing.status).toBe(404);
      expect(await missing.json()).toMatchObject({ error: { code: 'not_found' } });
    } finally {
      if ('closeAllConnections' in server) server.closeAllConnections();
      await new Promise<void>((resolve) => server.close(() => resolve()));
      quiet.mockRestore();
    }
  });

  it('requires a real frontend build at startup', () => {
    const api = createApi();
    expect(() => createWebApp(api, fixture)).toThrow('WEB_ROOT must point to a built frontend directory');
    expect(() => createWebApp(api, join(fixture, 'missing'))).toThrow('WEB_ROOT must point to a built frontend directory');
  });
});
