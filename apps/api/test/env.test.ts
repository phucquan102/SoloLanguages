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
  it('treats Google OAuth as optional and rejects partial configuration or insecure callbacks', () => {
    const keys = { GOOGLE_CLIENT_ID: 'local-id', GOOGLE_CLIENT_SECRET: 'secret-for-test' };
    expect(parseEnv({ DATABASE_URL }).GOOGLE_CLIENT_ID).toBeUndefined();
    expect(() => parseEnv({ DATABASE_URL, ...keys })).toThrow('Set all three Google OAuth variables together');
    expect(() => parseEnv({ DATABASE_URL, ...keys, GOOGLE_REDIRECT_URI: 'not-a-url' })).toThrow('GOOGLE_REDIRECT_URI');
    const loopback = 'http://127.0.0.1:8787/v1/auth/google/callback';
    expect(parseEnv({ DATABASE_URL, ...keys, GOOGLE_REDIRECT_URI: loopback }).GOOGLE_REDIRECT_URI).toBe(loopback);
    expect(() => parseEnv({
      DATABASE_URL, ...keys, GOOGLE_REDIRECT_URI: loopback, NODE_ENV: 'production', CORS_ORIGIN: 'https://solo.example',
    })).toThrow('Production requires an HTTPS Google callback');
  });
  it('limits the admin bootstrap to explicit account UUIDs', () => {
    expect(parseEnv({ DATABASE_URL }).ADMIN_ACCOUNT_IDS).toEqual([]);
    const id = 'da27e8d7-f2c6-4eea-8c5d-dff9c2728fe5';
    expect(parseEnv({ DATABASE_URL, ADMIN_ACCOUNT_IDS: ` ${id.toUpperCase()},${id} ` }).ADMIN_ACCOUNT_IDS).toEqual([id]);
    expect(() => parseEnv({ DATABASE_URL, ADMIN_ACCOUNT_IDS: 'owner@example.com' })).toThrow('ADMIN_ACCOUNT_IDS');
  });
  it('never prints rejected credentials in configuration errors', () => {
    try { parseEnv({ DATABASE_URL: 'invalid://user:top-secret@host/db' }); } catch (error) {
      expect(String(error)).not.toContain('top-secret');
    }
  });
});
