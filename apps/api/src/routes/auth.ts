import { Hono } from 'hono';
import { accountContextHeader } from '@solo/api-contract/account-context';
import { credentials, registration } from '@solo/api-contract';
import { checkDisplayName, normalizeDisplayName } from '@solo/core';
import { ApiError } from '../errors.ts';
import { body } from '../http.ts';
import { hashPassword, verifyPassword } from '../password.ts';
import { publicAccount, requireAccountContext, sessionAccess, tokenHash } from '../sessions.ts';
import { googleAuthRoutes } from './google-auth.ts';
import type { ApiEnv, Services } from '../types.ts';

export { cookieName, tokenHash } from '../sessions.ts';

export function authRoutes(services: Services) {
  const { env, repository, now } = services;
  const app = new Hono<ApiEnv>();
  const session = sessionAccess(services);
  app.route('/', googleAuthRoutes(services));
  app.post('/register', async (c) => {
    const input = await body(c, registration);
    if (checkDisplayName(input.displayName) !== 'ok') throw new ApiError(422, 'invalid_name', 'Display name must contain 2 to 24 characters');
    const retry = await repository.consumeAuthAttempt(tokenHash(`email:${input.email}`), now());
    if (retry) { c.header('Retry-After', String(retry)); throw new ApiError(429, 'rate_limited', 'Too many attempts; try again later'); }
    const account = await repository.createAccount(input.email, await hashPassword(input.password), normalizeDisplayName(input.displayName));
    if (!account) throw new ApiError(409, 'account_unavailable', 'Unable to register this email');
    if (!await session.start(c, account.id)) throw new ApiError(403, 'account_suspended', 'Your account is suspended');
    return c.json({ user: publicAccount(account, env), profile: await repository.readProfile(account.id) }, 201);
  });
  app.post('/login', async (c) => {
    const input = await body(c, credentials);
    const retry = await repository.consumeAuthAttempt(tokenHash(`email:${input.email}`), now());
    if (retry) { c.header('Retry-After', String(retry)); throw new ApiError(429, 'rate_limited', 'Too many attempts; try again later'); }
    const account = await repository.findAccount(input.email);
    const valid = await verifyPassword(input.password, account?.passwordHash ?? undefined);
    if (!account?.passwordHash || !valid) throw new ApiError(401, 'invalid_credentials', 'Email or password is incorrect');
    if (!await session.start(c, account.id)) throw new ApiError(403, 'account_suspended', 'Your account is suspended');
    return c.json({ user: publicAccount(account, env), profile: await repository.readProfile(account.id) });
  });
  app.post('/logout', async (c) => {
    const account = await session.account(c);
    if (!account) throw new ApiError(401, 'unauthenticated', 'Sign in to continue');
    requireAccountContext(c.req.header(accountContextHeader), account);
    await session.clear(c);
    return c.body(null, 204);
  });
  return app;
}
