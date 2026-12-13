import { accountContextHeader } from '@solo/api-contract/account-context';
import { randomUUID } from 'node:crypto';
import type { FeedbackRepository } from '@solo/db';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { parseEnv } from '../src/env.ts';
import { tokenHash } from '../src/sessions.ts';
import { memoryRepository } from './fixtures/repository.ts';

const origin = 'http://127.0.0.1:5173';
const now = new Date('2026-12-13T00:00:00Z');
const privatePath = '/v1/feedback/messages';
const adminPath = '/v1/admin/feedback';

describe('private feedback', () => {
  it('derives user and author from the authorized route and validates writes', async () => {
    const repository = memoryRepository();
    const learner = (await repository.createAccount('one@example.com', 'hash', 'First learner'))!;
    const other = (await repository.createAccount('two@example.com', 'hash', 'Second learner'))!;
    const admin = (await repository.createAccount('admin@example.com', 'hash', 'Administrator'))!;
    const users = [learner, other, admin];
    const tokens = ['A', 'B', 'C'].map((char) => char.repeat(43));
    await Promise.all(users.map((user, index) =>
      repository.createSession(user.id, tokenHash(tokens[index]!), new Date(now.getTime() + 60_000)),
    ));
    const history = vi.fn<FeedbackRepository['history']>().mockResolvedValue([]);
    const send = vi.fn<FeedbackRepository['send']>().mockImplementation(async (input) => ({
      kind: 'saved', message: { ...input, id: 1n },
    }));
    const feedback: FeedbackRepository = { history, send, threadExists: async (id) => id === learner.id, inbox: async () => [] };
    const env = parseEnv({ DATABASE_URL: 'postgresql://localhost/dev', NODE_ENV: 'test', CORS_ORIGIN: origin, ADMIN_ACCOUNT_IDS: admin.id });
    const app = createApp({ repository, env, feedback, now: () => now, ping: async () => {}, courses: [] });
    const request = (path: string, token?: string, data?: object, from = origin) => app.request(path, {
      method: data ? 'POST' : 'GET',
      headers: { ...(token ? { Cookie: `solo-session=${token}`, [accountContextHeader]: users[tokens.indexOf(token)]!.id } : {}), 'Content-Type': 'application/json', Origin: from },
      ...(data ? { body: JSON.stringify(data) } : {}),
    });

    expect((await request(privatePath)).status).toBe(401);
    expect((await request(`${adminPath}/threads`, tokens[0])).status).toBe(403);
    expect((await request(`${adminPath}/${learner.id}/messages`, tokens[1])).status).toBe(403);
    expect((await request(`${adminPath}/${other.id}/messages`, tokens[2])).status).toBe(404);
    const read = await request(`${privatePath}?userId=${learner.id}&before=42`, tokens[1]);
    expect(read.headers.get('cache-control')).toBe('no-store');
    expect(history).toHaveBeenCalledExactlyOnceWith(other.id, 41, 42n);
    expect((await request(`${privatePath}?before=9999999999999999999`, tokens[1])).status).toBe(422);

    const clientId = randomUUID();
    expect((await request(privatePath, tokens[0], { clientId, body: '   ' })).status).toBe(422);
    expect((await request(privatePath, tokens[0], { clientId, body: 'x'.repeat(2001) })).status).toBe(422);
    expect((await request(privatePath, tokens[0], { clientId, body: 'spam' }, 'https://other.example')).status).toBe(403);
    expect(send).not.toHaveBeenCalled();
    const sent = await request(privatePath, tokens[0], { clientId, body: ' Góp ý ', userId: other.id, author: 'admin' });
    expect(sent.status).toBe(201);
    expect(await sent.json()).toEqual({ id: '1', author: 'learner', body: 'Góp ý', createdAt: now.toISOString() });
    expect(send).toHaveBeenNthCalledWith(1, { clientId, userId: learner.id, createdAt: now, author: 'learner', body: 'Góp ý' });

    const reply = await request(`${adminPath}/${learner.id}/messages`, tokens[2], { clientId, body: 'Cảm ơn bạn', author: 'learner' });
    expect(reply.status).toBe(201);
    expect(send).toHaveBeenNthCalledWith(2, { clientId, userId: learner.id, createdAt: now, author: 'admin', body: 'Cảm ơn bạn' });
  });
});
