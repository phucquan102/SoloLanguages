import { Hono } from 'hono';
import { deleteCookie, getSignedCookie, setSignedCookie } from 'hono/cookie';
import { z } from 'zod';
import { checkDisplayName, normalizeDisplayName } from '@solo/core';
import { ApiError } from '../errors.ts';
import { exchangeGoogleCode, googleAuthorizeUrl, randomChallenge, sameSecret } from '../google-client.ts';
import { sessionAccess } from '../sessions.ts';
import type { ApiEnv, Services } from '../types.ts';

const maxAge = 10 * 60;
const random = z.string().regex(/^[a-zA-Z0-9_-]{43}$/u);
const flow = z.object({
  state: random, nonce: random, verifier: random,
  returnTo: z.string().max(1024),
  localSession: z.string().regex(/^[a-f0-9]{64}$/u).optional(),
  expiresAt: z.number().int(),
});

function returnPath(value: string | undefined, origin: string): string {
  if (!value?.startsWith('/') || value.length > 1024) return '/app';
  const url = URL.parse(value, origin);
  if (!url || url.origin !== origin) return '/app';
  const appRoute = ['/app', '/app/', '/courses', '/admin'].includes(url.pathname) || url.pathname.startsWith('/learn/');
  if (!appRoute) return '/app';
  url.searchParams.delete('googleAuth');
  return url.pathname + url.search + url.hash;
}

export function googleAuthRoutes(services: Services) {
  const { env, repository, now } = services;
  const app = new Hono<ApiEnv>();
  const enabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_REDIRECT_URI);
  app.get('/providers', (c) => c.json({ google: enabled }));
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.GOOGLE_REDIRECT_URI) return app;
  const config = { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET, redirectUri: env.GOOGLE_REDIRECT_URI };
  const production = env.NODE_ENV === 'production';
  const flowCookie = production ? '__Host-solo-google-oauth' : 'solo-google-oauth';
  const options = { path: '/', httpOnly: true, secure: production, sameSite: 'Lax' as const };
  const session = sessionAccess(services);

  const destination = (path: string, result?: string) => {
    const url = new URL(returnPath(path, env.CORS_ORIGIN), env.CORS_ORIGIN);
    if (result) url.searchParams.set('googleAuth', result);
    return url.toString();
  };

  app.get('/google', async (c) => {
    c.header('Referrer-Policy', 'no-referrer');
    const target = returnPath(c.req.query('returnTo'), env.CORS_ORIGIN);
    const link = c.req.query('intent') === 'link';
    const localSession = link ? session.hash(c) : undefined;
    if (link) {
      const account = await session.account(c);
      if (!localSession || !account) return c.redirect(destination(target, 'sign_in'), 303);
      if (c.req.query('account') !== account.id) return c.redirect(destination(target, 'account_changed'), 303);
    }
    const state = randomChallenge();
    const nonce = randomChallenge();
    const verifier = randomChallenge();
    const transaction = { state, nonce, verifier, returnTo: target, localSession, expiresAt: now().getTime() + maxAge * 1000 };
    await setSignedCookie(c, flowCookie, JSON.stringify(transaction), config.clientSecret, { ...options, maxAge });
    return c.redirect(googleAuthorizeUrl(config, state, nonce, verifier), 303);
  });

  app.get('/google/callback', async (c) => {
    c.header('Referrer-Policy', 'no-referrer');
    const raw = await getSignedCookie(c, config.clientSecret, flowCookie);
    if (!raw) return c.redirect(destination('/app', 'retry'), 303);
    let parsed: unknown;
    try { parsed = JSON.parse(raw); } catch { return c.redirect(destination('/app', 'retry'), 303); }
    const transaction = flow.safeParse(parsed);
    if (!transaction.success) return c.redirect(destination('/app', 'retry'), 303);
    const { state, nonce, verifier, expiresAt, localSession, returnTo } = transaction.data;
    const redirect = (result?: string) => c.redirect(destination(returnTo, result), 303);
    const responseState = c.req.query('state');
    if (expiresAt <= now().getTime() || !responseState || !random.safeParse(responseState).success || !sameSecret(responseState, state)) return redirect('retry');
    deleteCookie(c, flowCookie, options);
    if (c.req.query('error') === 'access_denied') return redirect('cancelled');
    const code = c.req.query('code');
    if (!code || code.length > 2048) return redirect('retry');

    const local = localSession && localSession === session.hash(c) ? await session.account(c) : undefined;
    if (localSession && !local) return redirect('sign_in');

    let identity: Awaited<ReturnType<typeof exchangeGoogleCode>>;
    try { identity = await exchangeGoogleCode(config, code, verifier, nonce, now()); }
    catch { return redirect('retry'); }

    if (local) {
      if (local.email !== identity.email) return redirect('email_mismatch');
      if (!await repository.linkGoogleAccount(local.id, local.email, identity.subject)) return redirect('already_used');
      return redirect('connected');
    }

    const name = normalizeDisplayName(identity.displayName ?? '');
    const displayName = checkDisplayName(name) === 'ok' ? name : 'Người học';
    const account = await repository.findGoogleAccount(identity.subject)
      ?? await repository.createGoogleAccount(identity.subject, identity.email, displayName)
      ?? await repository.findGoogleAccount(identity.subject);
    // Legacy password accounts may have been created without proving ownership of the email.
    if (!account) return redirect('link_required');
    if (!await session.start(c, account.id)) return redirect('suspended');
    return redirect('signed_in');
  });
  return app;
}
