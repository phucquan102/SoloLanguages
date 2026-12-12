import type { AdminRepository } from '@solo/db';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { parseEnv } from '../src/env.ts';
import { tokenHash } from '../src/routes/auth.ts';
import { memoryRepository } from './fixtures/repository.ts';

const now = new Date('2026-12-12T20:00:00Z');
const adminToken = 'A'.repeat(43);
const learnerToken = 'L'.repeat(43);
const endpoint = '/v1/admin/overview';
const session = (token: string) => ({ headers: { Cookie: `solo-session=${token}` } });

async function fixture({ enabled = true } = {}) {
  const repository = memoryRepository();
  const administrator = (await repository.createAccount('owner@example.com', 'private-password-hash', 'Owner'))!;
  const learner = (await repository.createAccount('learner@example.com', 'private-password-hash', 'Learner'))!;
  await repository.createSession(administrator.id, tokenHash(adminToken), new Date('2027-01-01'));
  await repository.createSession(learner.id, tokenHash(learnerToken), new Date('2027-01-01'));
  const snapshot = vi.fn<AdminRepository['snapshot']>().mockResolvedValue({
    accounts: 25, activeLearners: 8, learnersWithProgress: 12,
    users: [{ id: administrator.id, email: administrator.email, displayName: 'Owner', createdAt: now, lastStudyOn: '2026-12-12', coursesWithProgress: 2 }],
  });
  const app = createApp({
    env: parseEnv({ NODE_ENV: 'test', DATABASE_URL: 'postgres://test@localhost/test', ADMIN_ACCOUNT_IDS: enabled ? administrator.id : undefined }),
    repository, admin: { snapshot }, courses: [], now: () => now, ping: async () => {},
  });
  return { app, snapshot, administrator };
}

describe('read-only administration endpoint', () => {
  it('only advertises admin navigation to the account authorized by the server', async () => {
    const { app, administrator } = await fixture();
    const admin = await app.request('/v1/me', session(adminToken));
    const learner = await app.request('/v1/me', session(learnerToken));
    expect(await admin.json()).toMatchObject({ user: { id: administrator.id, isAdmin: true } });
    expect(await learner.json()).not.toHaveProperty('user.isAdmin');
  });

  it('requires a valid session and checks the server account before retrieving any data', async () => {
    const { app, snapshot, administrator } = await fixture();
    expect((await app.request(endpoint)).status).toBe(401);
    const denied = await app.request(endpoint, {
      headers: { ...session(learnerToken).headers, 'X-Admin-Account-Id': administrator.id, 'X-User-Email': administrator.email },
    });
    expect(denied.status).toBe(403);
    expect(await denied.json()).toMatchObject({ error: { code: 'admin_forbidden' } });
    expect(denied.headers.get('cache-control')).toBe('no-store');
    expect(snapshot).not.toHaveBeenCalled();
  });

  it('disables the dashboard when no account has been provisioned', async () => {
    const { app, snapshot } = await fixture({ enabled: false });
    expect((await app.request(endpoint, session(adminToken))).status).toBe(403);
    expect(snapshot).not.toHaveBeenCalled();
  });

  it('returns only dashboard fields and uses calendar days in the study timezone', async () => {
    const { app, snapshot, administrator } = await fixture();
    const response = await app.request(`${endpoint}?page=2`, session(adminToken));
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(snapshot).toHaveBeenCalledExactlyOnceWith({ offset: 20, limit: 20, sinceDate: '2026-12-07', throughDate: '2026-12-13' });
    expect(await response.json()).toEqual({
      accounts: 25, activeLearners: 8, learnersWithProgress: 12, page: 2, pageSize: 20,
      users: [{ id: administrator.id, email: administrator.email, displayName: 'Owner', createdAt: now.toISOString(), lastStudyOn: '2026-12-12', coursesWithProgress: 2 }],
    });
  });

  it('rejects invalid pages without querying and exposes no write method', async () => {
    const { app, snapshot } = await fixture();
    for (const page of ['0', '-1', '1.5', '1e3', '1000000', 'abc']) {
      expect((await app.request(`${endpoint}?page=${page}`, session(adminToken))).status).toBe(422);
    }
    const mutation = await app.request(endpoint, {
      method: 'POST', headers: { ...session(adminToken).headers, Origin: 'http://127.0.0.1:5173' },
    });
    expect(mutation.status).toBe(404);
    expect(snapshot).not.toHaveBeenCalled();
  });
});
