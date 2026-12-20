import { accountContextHeader } from '@solo/api-contract/account-context';
import { once } from 'node:events';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliCompressSync, brotliDecompressSync, gzipSync, gunzipSync } from 'node:zlib';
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
      writeFile(join(dist, 'index.html.br'), brotliCompressSync(shell)),
      writeFile(join(dist, 'index.html.gz'), gzipSync(shell)),
      writeFile(join(dist, 'assets', 'index-A1b2_c-3.js'), 'export {};'),
      writeFile(join(dist, 'assets', 'index-A1b2_c-3.js.br'), brotliCompressSync('export {};')),
      writeFile(join(dist, 'assets', 'index-G6c3-d9_.css'), 'body { color: black; }'),
      writeFile(join(dist, 'assets', 'example-C1a2_p-3.m4a'), 'sound'),
      writeFile(join(dist, 'audio', 'ko', 'example.m4a'), 'sound'),
      writeFile(join(dist, 'audio', '1234567890abcdef', '1234567890abcdef.m4a'), 'sound'),
      writeFile(join(dist, '.env'), 'private config'),
      writeFile(join(dist, 'assets', '.env'), 'private config'),
      writeFile(join(fixture, 'outside.txt'), 'outside dist'),
    ]);
    await symlink(join(fixture, 'outside.txt'), join(dist, 'assets', 'outside.txt'));
    await symlink(join(fixture, 'outside.txt'), join(dist, 'assets', 'index-G6c3-d9_.css.br'));
    app = createWebApp(createApi(), dist);
  });

  afterAll(async () => {
    if (fixture) await rm(fixture, { recursive: true, force: true });
  });

  it('serves the app on its public routes and keeps the shell revalidatable', async () => {
    for (const path of ['/', '/app', '/app/', '/courses', '/admin', '/admin/', '/learn/ko/topik1', '/learn/ko/topik1/review', '/learn/ko/topik/practice', '/learn/ko/topik/conversation', '/learn/ko/topik/placement', '/learn/ko/topik/feedback', '/learn/ko/topik1/day/ko%3Aday%3A1', '/learn/ko/topik1/quest/ko%3Aquest%3A1', '/learn/ko/topik1/test/ko%3Atest%3A1', '/learn/ko/topik/mock-exam/ko%3Atest%3A1']) {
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

  it('serves public pages and the study shell independently, with separate cache tags', async () => {
    const publicDist = join(fixture, 'public-dist');
    await mkdir(publicDist);
    const marketing = '<!doctype html><main>Trang chủ công khai</main>';
    await Promise.all([
      writeFile(join(publicDist, 'index.html'), shell),
      writeFile(join(publicDist, 'landing.html'), marketing),
      writeFile(join(publicDist, 'landing.html.br'), brotliCompressSync(marketing)),
      writeFile(join(publicDist, 'terms.html'), '<main>Điều khoản</main>'),
      writeFile(join(publicDist, 'privacy.html'), '<main>Chính sách bảo mật</main>'),
    ]);
    const site = createWebApp(createApi(), publicDist);
    const home = await site.request('/');
    expect(await home.text()).toBe(marketing);
    expect(home.headers.get('cache-control')).toBe('no-cache');
    expect((await site.request('/', { headers: { 'If-None-Match': home.headers.get('etag')! } })).status).toBe(304);
    const appPage = await site.request('/app?auth=register', { headers: { 'If-None-Match': home.headers.get('etag')! } });
    expect(appPage.status).toBe(200);
    expect(await appPage.text()).toBe(shell);
    const compressed = await site.request('/', { headers: { 'Accept-Encoding': 'br' } });
    expect(compressed.headers.get('content-encoding')).toBe('br');
    expect(brotliDecompressSync(Buffer.from(await compressed.arrayBuffer())).toString()).toBe(marketing);
    expect(await (await site.request('/terms')).text()).toContain('Điều khoản');
    expect(await (await site.request('/privacy/')).text()).toContain('Chính sách bảo mật');
    expect((await site.request('/landing.html')).status).toBe(404);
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
    const tag = versioned.headers.get('etag')!;
    const sameAudio = await app.request('/audio/1234567890abcdef/1234567890abcdef.m4a', { headers: { Range: 'bytes=1-3', 'If-Range': tag } });
    expect(sameAudio.status).toBe(206);
    expect(await sameAudio.text()).toBe('oun');
    const changedAudio = await app.request('/audio/1234567890abcdef/1234567890abcdef.m4a', { headers: { Range: 'bytes=1-3', 'If-Range': '"older"' } });
    expect(changedAudio.status).toBe(200);
    expect(await changedAudio.text()).toBe('sound');
  });

  it('negotiates lossless encodings and revalidates the matching shell version', async () => {
    const br = await app.request('/', { headers: { 'Accept-Encoding': 'gzip, br' } });
    expect(br.headers.get('content-encoding')).toBe('br');
    expect(br.headers.get('vary')).toBe('Accept-Encoding');
    expect(br.headers.get('cdn-cache-control')).toBe('no-store');
    expect(brotliDecompressSync(Buffer.from(await br.arrayBuffer())).toString()).toBe(shell);
    const tag = br.headers.get('etag')!;
    const unchanged = await app.request('/learn/ko/topik', { headers: { 'Accept-Encoding': 'br', 'If-None-Match': `"other", ${tag}` } });
    expect(unchanged.status).toBe(304);
    expect(unchanged.headers.get('etag')).toBe(tag);
    expect(unchanged.headers.get('vary')).toBe('Accept-Encoding');
    expect(unchanged.body).toBeNull();

    const gzip = await app.request('/', { headers: { 'Accept-Encoding': 'br;q=0.2, gzip;q=0.8', 'If-None-Match': tag } });
    expect(gzip.status).toBe(200);
    expect(gzip.headers.get('content-encoding')).toBe('gzip');
    expect(gunzipSync(Buffer.from(await gzip.arrayBuffer())).toString()).toBe(shell);
    const plain = await app.request('/', { headers: { 'Accept-Encoding': 'br;q=0, gzip;q=0' } });
    expect(plain.headers.get('content-encoding')).toBeNull();
    expect(plain.headers.get('vary')).toBe('Accept-Encoding');
    expect(await plain.text()).toBe(shell);
    const impossible = await app.request('/', { headers: { 'Accept-Encoding': 'identity;q=0, br;q=0, gzip;q=0' } });
    expect(impossible.status).toBe(406);
    const scriptHead = await app.request('/assets/index-A1b2_c-3.js', { method: 'HEAD', headers: { 'Accept-Encoding': 'br' } });
    expect(scriptHead.headers.get('content-type')).toMatch(/javascript/u);
    expect(scriptHead.headers.get('content-encoding')).toBe('br');
    expect(scriptHead.body).toBeNull();
    const css = await app.request('/assets/index-G6c3-d9_.css', { headers: { 'Accept-Encoding': 'br' } });
    expect(css.headers.get('content-encoding')).toBeNull();
    expect(await css.text()).toBe('body { color: black; }');
    expect((await app.request('/assets/index-A1b2_c-3.js.br')).status).toBe(404);

    const newer = join(fixture, 'new-dist');
    await mkdir(newer);
    await writeFile(join(newer, 'index.html'), shell + '<!-- next deploy -->');
    const updated = await createWebApp(createApi(), newer).request('/', { headers: { 'If-None-Match': plain.headers.get('etag')! } });
    expect(updated.status).toBe(200);
    expect(updated.headers.get('etag')).not.toBe(plain.headers.get('etag'));
    expect(await updated.text()).toContain('next deploy');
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
      const signedInBody = await signedIn.json() as { user: { id: string } };
      expect(signedInBody).toMatchObject({ user: { email: registration.email }, profile: { data: { displayName: registration.displayName } } });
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
      expect(me.headers.get('cache-control')).toBe('no-store');
      expect(me.headers.get('etag')).toBeNull();
      expect(await me.json()).toMatchObject({ user: { email: registration.email } });
      const second = await fetch(`${base}/api/v1/auth/register`, {
        method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...registration, email: 'another@example.com', displayName: 'An' }),
      });
      expect(second.status).toBe(201);
      const otherCookie = second.headers.get('set-cookie')!.split(';')[0]!;
      const other = await fetch(`${base}/api/v1/me`, { headers: { Cookie: otherCookie, 'If-None-Match': '*', 'Accept-Encoding': 'br' } });
      expect(other.status).toBe(200);
      expect(other.headers.get('cache-control')).toBe('no-store');
      expect(other.headers.get('etag')).toBeNull();
      expect(await other.json()).toMatchObject({ user: { email: 'another@example.com' } });
      const missing = await fetch(`${base}/api/v1/missing`, { headers: { ...headers, [accountContextHeader]: signedInBody.user.id } });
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
