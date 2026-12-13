import { accountContextChanged, accountContextHeader, accountContextRequired } from '@solo/api-contract/account-context';
import type { AdminRepository, FeedbackRepository } from '@solo/db';
import { expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { parseEnv } from '../src/env.ts';
import { tokenHash } from '../src/sessions.ts';
import { fixtureCourse } from './fixtures/course.ts';
import { memoryRepository } from './fixtures/repository.ts';

const origin = 'https://solo.example';
const now = new Date('2026-12-13T00:00:00Z');
const privateCourse = '/v1/courses/xx/starter';

it('checks the expected account before reading or changing feedback, moderation, sessions, and progress', async () => {
  const repository = memoryRepository();
  const learner = (await repository.createAccount('learner@example.test', 'hash', 'Learner'))!;
  const admin = (await repository.createAccount('admin@example.test', 'hash', 'Admin'))!;
  const learnerToken = 'L'.repeat(43);
  const adminToken = 'A'.repeat(43);
  await repository.createSession(learner.id, tokenHash(learnerToken), new Date(now.getTime() + 60_000));
  await repository.createSession(admin.id, tokenHash(adminToken), new Date(now.getTime() + 60_000));
  const history = vi.fn<FeedbackRepository['history']>().mockResolvedValue([]);
  const send = vi.fn<FeedbackRepository['send']>().mockResolvedValue({ kind: 'missing' });
  const inbox = vi.fn<FeedbackRepository['inbox']>().mockResolvedValue([]);
  const snapshot = vi.fn<AdminRepository['snapshot']>();
  const setSuspension = vi.fn<AdminRepository['setSuspension']>();
  const readProgress = vi.spyOn(repository, 'readLearning');
  const changeProgress = vi.spyOn(repository, 'updateLearning');
  const readProfile = vi.spyOn(repository, 'readProfile');
  const deleteSession = vi.spyOn(repository, 'deleteSession');
  const app = createApp({
    repository, env: parseEnv({ NODE_ENV: 'test', CORS_ORIGIN: origin, DATABASE_URL: 'postgres://test@localhost/test', ADMIN_ACCOUNT_IDS: admin.id }),
    admin: { snapshot, setSuspension }, feedback: { history, send, inbox, threadExists: async () => true },
    courses: [fixtureCourse()], now: () => now, ping: async () => {},
  });
  const request = (path: string, token: string, expected?: string, method = 'GET', data?: object) =>
    app.request(path, {
      method,
      headers: {
        Origin: origin, Cookie: `solo-session=${token}`,
        ...(expected ? { [accountContextHeader]: expected } : {}),
        ...(data ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(data ? { body: JSON.stringify(data) } : {}),
    });

  const privateActions = [
    ['/v1/me', 'GET'],
    ['/v1/feedback/messages', 'GET'],
    ['/v1/feedback/messages', 'POST', { body: 'private note', clientId: '612a8a65-104e-45dd-b3b2-654d4c9c256b' }],
    ['/v1/admin/overview', 'GET'],
    ['/v1/admin/feedback/threads', 'GET'],
    [`/v1/admin/feedback/${learner.id}/messages`, 'GET'],
    [`/v1/admin/feedback/${learner.id}/messages`, 'POST', { body: 'private reply', clientId: '612a8a65-104e-45dd-b3b2-654d4c9c256b' }],
    [`/v1/admin/users/${learner.id}/status`, 'PATCH', { suspended: true }],
    [`${privateCourse}/progress`, 'GET'],
    [`${privateCourse}/reset`, 'POST', { revision: 0 }],
    ['/v1/auth/logout', 'POST'],
  ] as const;
  for (const [path, method, data] of privateActions) {
    const response = await request(path, adminToken, learner.id, method, data);
    expect(response.status, path).toBe(409);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.has('Set-Cookie')).toBe(false);
    expect(await response.json()).toMatchObject({ error: { code: accountContextChanged } });
  }
  for (const operation of [readProfile, history, send, inbox, snapshot, setSuspension, readProgress, changeProgress, deleteSession]) {
    expect(operation).not.toHaveBeenCalled();
  }

  const oldClient = await request(`${privateCourse}/progress`, adminToken);
  expect(oldClient.status).toBe(409);
  expect(await oldClient.json()).toMatchObject({ error: { code: accountContextRequired } });
  expect((await request('/v1/me', adminToken)).status).toBe(200);
  expect((await request('/v1/courses', adminToken)).status).toBe(200);
  expect((await request('/v1/admin/overview', learnerToken, learner.id)).status).toBe(403);
  expect((await request('/v1/admin/overview', learnerToken, admin.id)).status).toBe(409);
  expect((await request('/v1/feedback/messages', learnerToken, learner.id)).status).toBe(200);
  expect(history).toHaveBeenCalledExactlyOnceWith(learner.id, 41, undefined);
  expect((await request(`${privateCourse}/progress`, adminToken, admin.id)).status).toBe(200);
  expect(readProgress).toHaveBeenCalledTimes(1);
});
