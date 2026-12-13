import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { parseEnv } from '../src/env.ts';
import { exchangeGoogleCode } from '../src/google-client.ts';
import { tokenHash } from '../src/sessions.ts';
import { memoryRepository } from './fixtures/repository.ts';

vi.mock('../src/google-client.ts', async (importOriginal) => ({
  ...await importOriginal<typeof import('../src/google-client.ts')>(),
  exchangeGoogleCode: vi.fn(),
}));

const origin = 'https://solo.example';
const now = () => new Date('2026-12-12T00:00:00Z');
const identity = { subject: 'google-sub-123', email: 'hello@example.com', displayName: 'Người học' };
const validVariables = {
  GOOGLE_CLIENT_ID: 'solo.apps.googleusercontent.com',
  GOOGLE_CLIENT_SECRET: 'test-client-secret',
  GOOGLE_REDIRECT_URI: origin + '/api/v1/auth/google/callback',
};
const cookiePair = (header: string) => header.split(';')[0]!;
const fixture = (enable = true) => {
  const repository = memoryRepository();
  const env = parseEnv({ DATABASE_URL: 'postgresql://localhost/dev', NODE_ENV: 'test', CORS_ORIGIN: origin, ...(enable ? validVariables : {}) });
  const app = createApp({ repository, env, now, ping: async () => {}, courses: [] });
  const accountsByCookie = new Map<string, string>();
  const signedIn = async (userId: string, char: string) => {
    const token = char.repeat(43);
    await repository.createSession(userId, tokenHash(token), new Date(now().getTime() + 30_000));
    const cookie = 'solo-session=' + token;
    accountsByCookie.set(cookie, userId);
    return cookie;
  };
  const begin = async (intent = 'login', path = '/learn/ko/topik/settings', session?: string, expectedAccount = session ? accountsByCookie.get(session) : undefined) => {
    const query = new URLSearchParams({ intent, returnTo: path });
    if (intent === 'link' && expectedAccount) query.set('account', expectedAccount);
    const response = await app.request('/v1/auth/google?' + query, session ? { headers: { cookie: session } } : undefined);
    expect(response.status).toBe(303);
    const url = new URL(response.headers.get('location')!);
    const cookie = response.headers.getSetCookie().find(value => value.startsWith('solo-google-oauth='));
    return { url, cookie: cookie ? cookiePair(cookie) : '' };
  };
  const callback = async (flow: Awaited<ReturnType<typeof begin>>, session?: string, override: Record<string, string> = {}) => {
    const params = new URLSearchParams({ state: flow.url.searchParams.get('state') ?? '', code: 'google-code', ...override });
    return app.request('/v1/auth/google/callback?' + params, { headers: { cookie: [flow.cookie, session].filter(Boolean).join('; ') } });
  };
  return { repository, app, signedIn, begin, callback };
};

describe('Google authorization flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(exchangeGoogleCode).mockReset();
    vi.mocked(exchangeGoogleCode).mockResolvedValue(identity);
  });

  it('keeps Google opt-in and uses a signed HttpOnly cookie and state', async () => {
    const disabled = fixture(false);
    expect(await (await disabled.app.request('/v1/auth/providers')).json()).toEqual({ google: false });
    const { app, begin, callback, repository } = fixture();
    expect(await (await app.request('/v1/auth/providers')).json()).toEqual({ google: true });
    const raw = await app.request('/v1/auth/google');
    expect(raw.headers.get('set-cookie')).toContain('HttpOnly');
    expect(raw.headers.get('set-cookie')).toContain('SameSite=Lax');
    const flow = await begin('login', '//outsider.example');
    const denied = await callback(flow, undefined, { state: 'different' });
    expect(denied.headers.get('location')).toBe(origin + '/app?googleAuth=retry');
    expect(exchangeGoogleCode).not.toHaveBeenCalled();
    expect(await repository.findGoogleAccount(identity.subject)).toBeUndefined();
    const cancelled = await callback(flow, undefined, { error: 'access_denied', code: '' });
    expect(cancelled.headers.get('location')).toBe(origin + '/app?googleAuth=cancelled');
    expect(exchangeGoogleCode).not.toHaveBeenCalled();
    const malformed = await begin('login', '//[');
    const cancelledMalformed = await callback(malformed, undefined, { error: 'access_denied' });
    expect(cancelledMalformed.headers.get('location')).toBe(origin + '/app?googleAuth=cancelled');
  });

  it('creates one Google account, resumes it by stable subject and preserves the requested app route', async () => {
    const { app, repository, begin, callback } = fixture();
    const initial = await begin('login', '/admin');
    const response = await callback(initial);
    expect(response.headers.get('location')).toBe(origin + '/admin?googleAuth=signed_in');
    const session = response.headers.getSetCookie().find(value => value.startsWith('solo-session='))!;
    const me = await (await app.request('/v1/me', { headers: { cookie: cookiePair(session) } })).json();
    expect(me).toMatchObject({ user: { email: identity.email, googleLinked: true }, profile: { data: { displayName: identity.displayName } } });
    expect(JSON.stringify(me)).not.toMatch(/passwordHash|googleSubject/u);
    const account = await repository.findAccount(identity.email);
    expect(account?.passwordHash).toBeNull();

    vi.mocked(exchangeGoogleCode).mockResolvedValue({ ...identity, email: 'new-google-email@example.com' });
    const again = await callback(await begin());
    expect(again.headers.getSetCookie().some(value => value.startsWith('solo-session='))).toBe(true);
    expect((await repository.findGoogleAccount(identity.subject))?.id).toEqual(account?.id);
    expect(await repository.findAccount('new-google-email@example.com')).toBeUndefined();
  });

  it('does not start linking from a screen bound to a different account', async () => {
    const { repository, begin, signedIn } = fixture();
    const oldAccount = (await repository.createAccount('first@example.test', 'hash', 'First'))!;
    const currentAccount = (await repository.createAccount('second@example.test', 'hash', 'Second'))!;
    const cookie = await signedIn(currentAccount.id, 'b');
    const result = await begin('link', '/learn/ko/topik/settings', cookie, oldAccount.id);
    expect(result.url.origin).toBe(origin);
    expect(result.url.searchParams.get('googleAuth')).toBe('account_changed');
    expect(result.cookie).toBe('');
    expect(exchangeGoogleCode).not.toHaveBeenCalled();
  });

  it('requires password account ownership and a matching verified email to link without changing the account', async () => {
    const { repository, begin, callback, signedIn } = fixture();
    const original = (await repository.createAccount(identity.email, 'existing-password-hash', 'Học viên'))!;
    const duplicate = await callback(await begin());
    expect(duplicate.headers.get('location')).toContain('googleAuth=link_required');
    expect(duplicate.headers.getSetCookie().some(value => value.startsWith('solo-session='))).toBe(false);
    expect(await repository.findGoogleAccount(identity.subject)).toBeUndefined();

    const session = await signedIn(original.id, 'a');
    vi.mocked(exchangeGoogleCode).mockResolvedValue({ ...identity, email: 'other@example.com' });
    const mismatch = await callback(await begin('link', '/learn/ko/topik/settings', session), session);
    expect(mismatch.headers.get('location')).toContain('googleAuth=email_mismatch');

    const differentSession = await signedIn(original.id, 'b');
    const stale = await callback(await begin('link', '/learn/ko/topik/settings', session), differentSession);
    expect(stale.headers.get('location')).toContain('googleAuth=sign_in');
    expect(await repository.findGoogleAccount(identity.subject)).toBeUndefined();

    vi.mocked(exchangeGoogleCode).mockResolvedValue(identity);
    const attached = await callback(await begin('link', '/learn/ko/topik/settings', session), session);
    expect(attached.headers.get('location')).toContain('googleAuth=connected');
    expect(await repository.findGoogleAccount(identity.subject)).toMatchObject({ id: original.id, passwordHash: 'existing-password-hash' });
    expect((await repository.readProfile(original.id)).data.displayName).toBe('Học viên');
  });
});
