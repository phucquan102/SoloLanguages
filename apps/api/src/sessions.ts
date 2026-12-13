import { createHash, randomBytes } from 'node:crypto';
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { Account } from '@solo/db';
import { accountContextChanged, accountContextRequired } from '@solo/api-contract/account-context';
import type { AuthResponse } from '@solo/api-contract';
import { ApiError } from './errors.ts';
import type { Env } from './env.ts';
import type { ApiEnv, Services } from './types.ts';

export const tokenHash = (token: string): string => createHash('sha256').update(token).digest('hex');
export const cookieName = (production: boolean): string => production ? '__Host-solo-session' : 'solo-session';
const maxAge = 30 * 24 * 60 * 60;

export function requireAccountContext(expected: string | undefined, account: Account) {
  if (!expected) throw new ApiError(409, accountContextRequired, 'Reload to confirm your account');
  if (expected !== account.id) throw new ApiError(409, accountContextChanged, 'The current account has changed');
}

export function canAccessAdmin(accountId: string, env: Pick<Env, 'ADMIN_ACCOUNT_IDS'>): boolean {
  return env.ADMIN_ACCOUNT_IDS.includes(accountId);
}

export function publicAccount(account: Account, env: Pick<Env, 'ADMIN_ACCOUNT_IDS'>): AuthResponse['user'] {
  return {
    id: account.id, email: account.email,
    ...(account.googleSubject ? { googleLinked: true } : {}),
    ...(canAccessAdmin(account.id, env) ? { isAdmin: true } : {}),
  };
}

export function sessionAccess({ env, repository, now }: Services) {
  const production = env.NODE_ENV === 'production';
  const name = cookieName(production);
  const options = { path: '/', httpOnly: true, secure: production, sameSite: 'Lax' as const };
  const hash = (context: Context<ApiEnv>) => {
    const token = getCookie(context, name);
    return token && /^[a-zA-Z0-9_-]{43}$/u.test(token) ? tokenHash(token) : undefined;
  };

  return {
    hash,
    async account(context: Context<ApiEnv>) {
      const id = hash(context);
      return id ? repository.findSession(id, now()) : undefined;
    },
    async start(context: Context<ApiEnv>, userId: string) {
      const previous = hash(context);
      const token = randomBytes(32).toString('base64url');
      if (!await repository.createSession(userId, tokenHash(token), new Date(now().getTime() + maxAge * 1000))) return false;
      if (previous) await repository.deleteSession(previous);
      setCookie(context, name, token, { ...options, maxAge });
      return true;
    },
    async clear(context: Context<ApiEnv>) {
      const id = hash(context);
      if (id) await repository.deleteSession(id);
      deleteCookie(context, name, options);
    },
  };
}
