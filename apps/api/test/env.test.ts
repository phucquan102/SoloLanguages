import { describe, expect, it } from 'vitest';
import { parseEnv } from '../src/env.ts';

const DATABASE_URL = 'postgres://app:secret@localhost/db';

describe('environment validation', () => {
  it('rejects unsafe production origins and invalid time zones', () => {
    for (const extra of [{ NODE_ENV: 'production' }, { CORS_ORIGIN: '*' }, { CORS_ORIGIN: 'https://site.example/path' }, { CORS_ORIGIN: 'https://site.example/' }, { STUDY_TIME_ZONE: 'invalid' }]) {
      expect(() => parseEnv({ DATABASE_URL, ...extra })).toThrow('Invalid environment');
    }
  });
  it('derives the production CORS origin on Render when no explicit origin is configured', () => {
    const render = { DATABASE_URL, NODE_ENV: 'production', RENDER: 'true', RENDER_EXTERNAL_URL: 'https://solo.onrender.com' };
    expect(parseEnv(render).CORS_ORIGIN).toBe('https://solo.onrender.com');
    expect(parseEnv({ ...render, CORS_ORIGIN: 'https://learn.example.com' }).CORS_ORIGIN).toBe('https://learn.example.com');
    expect(() => parseEnv({ ...render, RENDER: 'false' })).toThrow('Production requires an HTTPS CORS_ORIGIN');
    expect(() => parseEnv({ ...render, RENDER_EXTERNAL_URL: 'http://solo.onrender.com' })).toThrow('Production requires an HTTPS CORS_ORIGIN');
    expect(() => parseEnv({ ...render, RENDER_EXTERNAL_URL: 'https://solo.onrender.com/path' })).toThrow('CORS_ORIGIN');
  });
  it('keeps development defaults and accepts an optional frontend build path', () => {
    expect(parseEnv({ DATABASE_URL, RENDER_EXTERNAL_URL: 'https://solo.onrender.com' }).CORS_ORIGIN).toBe('http://127.0.0.1:5173');
    expect(parseEnv({ DATABASE_URL }).WEB_ROOT).toBeUndefined();
    expect(parseEnv({ DATABASE_URL, WEB_ROOT: 'apps/web/dist' }).WEB_ROOT).toBe('apps/web/dist');
    expect(() => parseEnv({ DATABASE_URL, WEB_ROOT: ' ' })).toThrow('WEB_ROOT');
  });
  it('never prints rejected credentials in configuration errors', () => {
    try { parseEnv({ DATABASE_URL: 'invalid://user:top-secret@host/db' }); } catch (error) {
      expect(String(error)).not.toContain('top-secret');
    }
  });
});
