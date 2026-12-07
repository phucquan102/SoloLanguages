import { createHash, randomBytes } from 'node:crypto';
import { Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { credentials, registration } from '@solo/api-contract';
import { checkDisplayName, normalizeDisplayName } from '@solo/core';
import { ApiError } from '../errors.ts';
import { body } from '../http.ts';
import { hashPassword, verifyPassword } from '../password.ts';
import type { ApiEnv, Services } from '../types.ts';

export const tokenHash = (token: string): string => createHash('sha256').update(token).digest('hex');
export const cookieName = (production: boolean): string => production ? '__Host-solo-session' : 'solo-session';

export function authRoutes({ env, repository, now }: Services) {
  const app = new Hono<ApiEnv>();
  const production = env.NODE_ENV === 'production';
  const name = cookieName(production);
  const cookieOptions = { path: '/', httpOnly: true, secure: production, sameSite: 'Lax' as const };
  const maxAge = 30 * 24 * 60 * 60;

  const establishSession = async (c: Parameters<typeof setCookie>[0], userId: string) => {
    const previous = getCookie(c, name);
    if (previous) await repository.deleteSession(tokenHash(previous));
    const token = randomBytes(32).toString('base64url');
    await repository.createSession(userId, tokenHash(token), new Date(now().getTime() + maxAge * 1000));
    setCookie(c, name, token, { ...cookieOptions, maxAge });
  };
  app.post('/register', async (c) => {
    const input = await body(c, registration);
    if (checkDisplayName(input.displayName) !== 'ok') throw new ApiError(422, 'invalid_name', 'Display name must contain 2 to 24 characters');
    const retry = await repository.consumeAuthAttempt(tokenHash(`email:${input.email}`), now());
    if (retry) { c.header('Retry-After', String(retry)); throw new ApiError(429, 'rate_limited', 'Too many attempts; try again later'); }
    const account = await repository.createAccount(input.email, await hashPassword(input.password), normalizeDisplayName(input.displayName));
    if (!account) throw new ApiError(409, 'account_unavailable', 'Unable to register this email');
    await establishSession(c, account.id);
    return c.json({ user: { id: account.id, email: account.email }, profile: await repository.readProfile(account.id) }, 201);
  });
  app.post('/login', async (c) => {
    const input = await body(c, credentials);
    const retry = await repository.consumeAuthAttempt(tokenHash(`email:${input.email}`), now());
    if (retry) { c.header('Retry-After', String(retry)); throw new ApiError(429, 'rate_limited', 'Too many attempts; try again later'); }
    const account = await repository.findAccount(input.email);
    const valid = await verifyPassword(input.password, account?.passwordHash);
    if (!account || !valid) throw new ApiError(401, 'invalid_credentials', 'Email or password is incorrect');
    await establishSession(c, account.id);
    return c.json({ user: { id: account.id, email: account.email }, profile: await repository.readProfile(account.id) });
  });
  app.post('/logout', async (c) => {
    const token = getCookie(c, name);
    if (token) await repository.deleteSession(tokenHash(token));
    deleteCookie(c, name, cookieOptions);
    return c.body(null, 204);
  });
  return app;
}
