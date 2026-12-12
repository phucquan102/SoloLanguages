import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { JWTVerifyGetKey } from 'jose';
import { z } from 'zod';

export interface GoogleConfig { clientId: string; clientSecret: string; redirectUri: string }
const signingKeys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'), { timeoutDuration: 8000 });
const claims = z.object({
  sub: z.string().min(1).max(255),
  email: z.email().max(254).transform(email => email.toLowerCase()),
  email_verified: z.literal(true),
  nonce: z.string().min(1),
  azp: z.string().optional(),
  name: z.string().max(1000).optional(),
});

export const randomChallenge = () => randomBytes(32).toString('base64url');
export function sameSecret(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function verifyGoogleToken(token: string, clientId: string, nonce: string, now: Date, key: JWTVerifyGetKey = signingKeys) {
  const { payload } = await jwtVerify(token, key, {
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
    audience: clientId,
    algorithms: ['RS256'],
    requiredClaims: ['exp', 'iat', 'sub', 'nonce'],
    maxTokenAge: '10m',
    clockTolerance: 15,
    currentDate: now,
  });
  const identity = claims.parse(payload);
  if (!sameSecret(identity.nonce, nonce)
    || ((Array.isArray(payload.aud) || identity.azp !== undefined) && identity.azp !== clientId)) {
    throw new Error('Google token does not match the authorization request');
  }
  return { subject: identity.sub, email: identity.email, displayName: identity.name };
}

export function googleAuthorizeUrl(config: GoogleConfig, state: string, nonce: string, verifier: string) {
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: config.clientId, redirect_uri: config.redirectUri, response_type: 'code',
    scope: 'openid email profile', state, nonce, prompt: 'select_account',
    code_challenge_method: 'S256', code_challenge: createHash('sha256').update(verifier).digest('base64url'),
  }).toString();
  return url.toString();
}

const tokenResponse = z.object({ id_token: z.string().min(1).max(32_768) });

export async function exchangeGoogleCode(config: GoogleConfig, code: string, verifier: string, nonce: string, now: Date) {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
    body: new URLSearchParams({
      grant_type: 'authorization_code', code, client_id: config.clientId, client_secret: config.clientSecret,
      redirect_uri: config.redirectUri, code_verifier: verifier,
    }),
  });
  if (!response.ok) throw new Error('Google code exchange failed');
  return verifyGoogleToken(tokenResponse.parse(await response.json()).id_token, config.clientId, nonce, now);
}
