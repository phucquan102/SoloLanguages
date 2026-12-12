import { createHash } from 'node:crypto';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { describe, expect, it } from 'vitest';
import { googleAuthorizeUrl, verifyGoogleToken } from '../src/google-client.ts';

const clock = new Date('2026-12-12T00:00:00Z');
const issuedAt = Math.floor(clock.getTime() / 1000);
const clientId = 'solo.apps.googleusercontent.com';
const nonce = 'expected-nonce';

describe('Google provider tokens', () => {
  it('binds the authorization URL to the callback, OAuth state, nonce and S256 verifier', () => {
    const redirectUri = 'https://solo.example/api/v1/auth/google/callback';
    const url = new URL(googleAuthorizeUrl({ clientId, clientSecret: 'test-secret', redirectUri }, 'state-id', nonce, 'verifier'));
    expect(url.origin).toBe('https://accounts.google.com');
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: clientId, redirect_uri: redirectUri, response_type: 'code', scope: 'openid email profile',
      state: 'state-id', nonce, code_challenge_method: 'S256',
      code_challenge: createHash('sha256').update('verifier').digest('base64url'),
    });
    expect(url.search).not.toContain('test-secret');
  });

  it('verifies the Google signature, issuer, audience, nonce, age and verified email before returning identity', async () => {
    const keys = await generateKeyPair('RS256');
    const other = await generateKeyPair('RS256');
    const verification = createLocalJWKSet({ keys: [{ ...(await exportJWK(keys.publicKey)), kid: 'fake-google' }] });
    const sign = (claims: Record<string, unknown> = {}, key = keys.privateKey) => new SignJWT({
      sub: 'stable-google-subject', iss: 'https://accounts.google.com', aud: clientId, exp: issuedAt + 600,
      iat: issuedAt, nonce, email: 'Learner@example.com', email_verified: true, name: 'Người học', ...claims,
    }).setProtectedHeader({ alg: 'RS256', kid: 'fake-google' }).sign(key);
    const verify = (token: string) => verifyGoogleToken(token, clientId, nonce, clock, verification);
    await expect(verify(await sign())).resolves.toMatchObject({
      subject: 'stable-google-subject', email: 'learner@example.com', displayName: 'Người học',
    });
    for (const invalid of [
      { nonce: 'different' }, { aud: 'other-app' }, { azp: 'other-app' }, { iss: 'https://different.example' },
      { email_verified: false }, { exp: issuedAt - 20 }, { iat: issuedAt - 1200 },
    ]) await expect(verify(await sign(invalid))).rejects.toThrow();
    await expect(verify(await sign({}, other.privateKey))).rejects.toThrow();
  });
});
