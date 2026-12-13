import { accountContextHeader } from '@solo/api-contract/account-context';
import type { AuthResponse, LearningResponse, LessonResponse, ReviewResponse, TestResponse } from '@solo/api-contract';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { parseEnv } from '../src/env.ts';
import { hashPassword, verifyPassword } from '../src/password.ts';
import { tokenHash } from '../src/routes/auth.ts';
import { fixtureCourse } from './fixtures/course.ts';
import { memoryRepository } from './fixtures/repository.ts';

const origin = 'http://127.0.0.1:5173';
const password = 'strong-password-123';
const base = '/v1/courses/xx/starter';
const now = new Date('2026-11-26T18:00:00Z'); // November 27 in the study time zone.
let repository: ReturnType<typeof memoryRepository>;
let app: ReturnType<typeof createApp>;
let cookie: string;
let accountId: string;
const input = (id: string, value = 0) => [{ questionId: id, input: value }];
async function request(path: string, method = 'GET', data?: unknown, options: { cookie?: string; origin?: string; expectedAccount?: string } = {}) {
  return app.request(path, { method, headers: { Origin: options.origin ?? origin, 'Content-Type': 'application/json', Cookie: options.cookie ?? cookie, [accountContextHeader]: options.expectedAccount ?? accountId }, ...(data === undefined ? {} : { body: JSON.stringify(data) }) });
}
async function complete(id: string, revision: number) {
  return request(`${base}/quests/quest-${id}/lessons/${id}/submit`, 'POST', { revision, answers: input(`q-${id}`) });
}
beforeEach(async () => {
  repository = memoryRepository();
  app = createApp({ env: parseEnv({ DATABASE_URL: 'postgres://test@localhost/test', NODE_ENV: 'test' }), repository, courses: [fixtureCourse(), fixtureCourse('xy')], now: () => now, ping: async () => {} });
  const user = await repository.createAccount('learner@example.com', await hashPassword(password), 'Minh');
  accountId = user!.id;
  const token = 'a'.repeat(43);
  await repository.createSession(user!.id, tokenHash(token), new Date(now.getTime() + 60_000));
  cookie = `solo-session=${token}`;
});

describe('health and transport', () => {
  it('has liveness, readiness, request IDs and security headers', async () => {
    const response = await request('/health');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
    expect(response.headers.get('x-request-id')).toBeTruthy();
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect((await request('/health/ready')).status).toBe(200);
  });
  it('returns 503 if the database is slow, without leaking its error', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const unavailable = createApp({ env: parseEnv({ DATABASE_URL: 'postgres://test@localhost/test', NODE_ENV: 'test' }), repository, courses: [], now: () => now, ping: () => new Promise(() => {}), readyTimeoutMs: 5 });
    const response = await unavailable.request('/health/ready');
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: 'unavailable' });
    spy.mockRestore();
  });
  it('rejects missing/foreign origins before any write, and supports credentialed CORS', async () => {
    expect((await request('/v1/auth/logout', 'POST', {}, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await app.request('/v1/auth/logout', { method: 'POST' })).status).toBe(403);
    const response = await app.request('/v1/auth/login', { method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': accountContextHeader } });
    expect(response.headers.get('access-control-allow-origin')).toBe(origin);
    expect(response.headers.get('access-control-allow-credentials')).toBe('true');
    expect(response.headers.get('access-control-allow-headers')?.toLowerCase()).toContain(accountContextHeader.toLowerCase());
  });
  it('rejects malformed JSON, wrong content type, unknown fields and oversized bodies', async () => {
    const headers = { Origin: origin, 'Content-Type': 'application/json' };
    expect((await app.request('/v1/auth/login', { method: 'POST', headers, body: '{' })).status).toBe(400);
    expect((await app.request('/v1/auth/login', { method: 'POST', headers: { Origin: origin }, body: '{}' })).status).toBe(415);
    expect((await request('/v1/auth/login', 'POST', { email: 'x@y.com', password, userId: 'victim' })).status).toBe(422);
    expect((await app.request('/v1/auth/login', { method: 'POST', headers, body: JSON.stringify({ value: 'a'.repeat(140_000) }) })).status).toBe(413);
  });
});

describe('accounts and sessions', () => {
  it('hashes passwords with a unique salt and verifies without storing the password', async () => {
    const a = await hashPassword(password);
    const b = await hashPassword(password);
    expect(a).not.toBe(b);
    expect(a).not.toContain(password);
    expect(await verifyPassword(password, a)).toBe(true);
    expect(await verifyPassword('incorrect', a)).toBe(false);
    expect(await verifyPassword(password)).toBe(false);
  });
  it('registers, normalizes email/name and issues an HttpOnly cookie', async () => {
    const response = await request('/v1/auth/register', 'POST', { email: 'New@Example.com', password, displayName: '  Lan  Anh  ' }, { cookie: '' });
    expect(response.status).toBe(201);
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
    expect(response.headers.get('set-cookie')).toContain('SameSite=Lax');
    const json = await response.json() as AuthResponse;
    expect(json.user.email).toBe('new@example.com');
    expect(json.profile.data.displayName).toBe('Lan Anh');
    expect(JSON.stringify(json)).not.toContain('passwordHash');
  });
  it('returns the same login error for unknown users and wrong passwords', async () => {
    for (const email of ['unknown@example.com', 'learner@example.com']) {
      const response = await request('/v1/auth/login', 'POST', { email, password: 'wrong-password-12' });
      expect(response.status).toBe(401);
      expect((await response.json() as { error: { code: string } }).error.code).toBe('invalid_credentials');
    }
  });
  it('logs in and revokes the previous session, then logs out server-side', async () => {
    const response = await request('/v1/auth/login', 'POST', { email: 'learner@example.com', password });
    expect(response.status).toBe(200);
    const newCookie = response.headers.get('set-cookie')!.split(';')[0]!;
    expect((await request('/v1/me')).status).toBe(401);
    expect((await request('/v1/me', 'GET', undefined, { cookie: newCookie })).status).toBe(200);
    expect((await request('/v1/auth/logout', 'POST', {}, { cookie: newCookie })).status).toBe(204);
    expect((await request('/v1/me', 'GET', undefined, { cookie: newCookie })).status).toBe(401);
  });
  it('rejects expired and missing sessions', async () => {
    const user = await repository.findAccount('learner@example.com');
    await repository.createSession(user!.id, tokenHash('b'.repeat(43)), new Date(now.getTime() - 1));
    expect((await request('/v1/me', 'GET', undefined, { cookie: `solo-session=${'b'.repeat(43)}` })).status).toBe(401);
    expect((await request('/v1/me', 'GET', undefined, { cookie: '' })).status).toBe(401);
  });
  it('limits repeated login attempts and provides a retry interval', async () => {
    for (let i = 0; i < 10; i++) await repository.consumeAuthAttempt(tokenHash('email:learner@example.com'), now);
    const response = await request('/v1/auth/login', 'POST', { email: 'learner@example.com', password });
    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBe('900');
  });
  it('issues host-only Secure cookies in production', async () => {
    app = createApp({ env: parseEnv({ DATABASE_URL: 'postgres://test@localhost/test', NODE_ENV: 'production', CORS_ORIGIN: 'https://learn.example.com' }), repository, courses: [], now: () => now, ping: async () => {} });
    const response = await request('/v1/auth/login', 'POST', { email: 'learner@example.com', password }, { origin: 'https://learn.example.com', cookie: '' });
    expect(response.headers.get('set-cookie')).toMatch(/^__Host-solo-session=/u);
    expect(response.headers.get('set-cookie')).toContain('Secure');
    expect(response.headers.get('set-cookie')).not.toContain('Domain');
  });
});

describe('server-owned learning state', () => {
  it('serves an extensible catalog and empty course state without answer keys', async () => {
    const catalog = await (await request('/v1/courses', 'GET', undefined, { cookie: '' })).json() as { courses: { language: string }[] };
    expect(catalog.courses.map((item: { language: string }) => item.language)).toEqual(['xx', 'xy']);
    const state = await (await request(`${base}/progress`)).json() as LearningResponse;
    expect(state.revision).toBe(0);
    expect(state.progress.xp).toBe(0);
    const quest = await (await request(`${base}/quests/quest-one`)).json() as { lessons: { questions: { correctIndex?: number; explanations?: unknown; options: string[] }[] }[] };
    const question = quest.lessons[0]!.questions[0]!;
    expect(question.correctIndex).toBeUndefined();
    expect(question.explanations).toBeUndefined();
    expect(question.options).toEqual(['yes', 'no']);
  });
  it('blocks direct URLs and submissions to locked lessons and tests', async () => {
    expect((await request(`${base}/quests/quest-two`)).status).toBe(403);
    expect((await complete('two', 0)).status).toBe(403);
    expect((await request(`${base}/tests/test1`)).status).toBe(403);
    expect((await request(`${base}/tests/test1/submit`, 'POST', { revision: 0, answers: input('a-test1') })).status).toBe(403);
    expect((await complete('three', 0)).status).toBe(403);
  });
  it('keeps compact progress private and returns the same authoritative lesson result', async () => {
    const submit = `${base}/quests/quest-one/lessons/one/submit?view=compact`;
    const written = await request(submit, 'POST', { revision: 0, answers: input('q-one') });
    expect(written.headers.get('cache-control')).toBe('no-store');
    const compact = await written.json() as LessonResponse;
    const { schedule, stats, ...snapshot } = await (await request(`${base}/progress`)).json() as LearningResponse;
    expect(schedule.days[0]!.mainQuests[0]!.status).toBe('done');
    expect(stats.earnedXp).toBe(10);
    expect(compact).toEqual({ ...snapshot, completed: true, answers: [expect.objectContaining({ questionId: 'q-one', correct: true })] });
    expect(await (await request(`${base}/progress?view=compact`)).json()).toEqual(snapshot);
    expect((await request(submit, 'POST', { revision: 0, answers: input('q-one') })).status).toBe(409);

    const other = await repository.createAccount('another@example.com', 'test-hash', 'An');
    const otherToken = 'd'.repeat(43);
    await repository.createSession(other!.id, tokenHash(otherToken), new Date(now.getTime() + 60_000));
    const otherProgress = await request(`${base}/progress?view=compact`, 'GET', undefined, { cookie: `solo-session=${otherToken}`, expectedAccount: other!.id });
    expect(otherProgress.headers.get('cache-control')).toBe('no-store');
    expect(await otherProgress.json()).toMatchObject({ revision: 0, progress: { xp: 0 } });
  });
  it('rejects forged XP, missing/duplicate/unknown answers and wrong revisions', async () => {
    const path = `${base}/quests/quest-one/lessons/one/submit`;
    for (const answers of [[], [...input('q-one'), ...input('q-one')], input('q-other')]) {
      expect((await request(path, 'POST', { revision: 0, answers })).status).toBe(422);
    }
    expect((await request(path, 'POST', { revision: 0, answers: input('q-one'), xp: 99999 })).status).toBe(422);
    expect((await complete('one', 1)).status).toBe(409);
  });
  it('grades wrong answers without awarding completion, vocabulary or XP', async () => {
    const response = await request(`${base}/quests/quest-one/lessons/one/submit`, 'POST', { revision: 0, answers: input('q-one', 1) });
    const data = await response.json() as LessonResponse;
    expect(data.completed).toBe(false);
    expect(data.answers[0]!.correct).toBe(false);
    expect(data.progress.xp).toBe(0);
    expect(data.progress.vocab).toEqual({});
  });
  it('completes lessons, awards XP once, records the server date, and prevents stale replay', async () => {
    const first = await (await complete('one', 0)).json() as LessonResponse;
    expect(first.completed).toBe(true);
    expect(first.progress.xp).toBe(10);
    expect(first.streak.lastDate).toBe('2026-11-27');
    expect(first.progress.vocab.word1!.box).toBe(1);
    expect((await complete('one', 0)).status).toBe(409);
    const replay = await (await complete('one', 1)).json() as TestResponse & LessonResponse;
    expect(replay.progress.xp).toBe(10);
    expect(replay.streak.current).toBe(1);
  });
  it('passes tests on the server, unlocks the next day and gives no repeat XP', async () => {
    await complete('one', 0);
    await complete('two', 1);
    const submit = (revision: number, value = 0) => request(`${base}/tests/test1/submit`, 'POST', { revision, answers: input('a-test1', value) });
    const failed = await (await submit(2, 1)).json() as TestResponse;
    expect(failed.score.passed).toBe(false);
    expect(failed.schedule.days[1]!.unlocked).toBe(false);
    const passed = await (await submit(3)).json() as TestResponse;
    expect(passed.score.passed).toBe(true);
    expect(passed.schedule.days[1]!.unlocked).toBe(true);
    const replay = await (await submit(4)).json() as TestResponse & LessonResponse;
    expect(replay.progress.xp).toBe(passed.progress.xp);
    expect(replay.progress.tests.test1!.attempts).toBe(3);
  });
  it('separates users and languages while keeping a shared study streak', async () => {
    await complete('one', 0);
    const otherCourse = await (await request('/v1/courses/xy/starter/progress')).json() as LearningResponse;
    expect(otherCourse.progress.xp).toBe(0);
    expect(otherCourse.streak.current).toBe(1);
    const user = await repository.createAccount('other@example.com', 'unused', 'Lan');
    await repository.createSession(user!.id, tokenHash('c'.repeat(43)), new Date(now.getTime() + 60_000));
    const otherUser = await (await request(`${base}/progress`, 'GET', undefined, { cookie: `solo-session=${'c'.repeat(43)}`, expectedAccount: user!.id })).json() as LearningResponse;
    expect(otherUser.progress.xp).toBe(0);
    expect(otherUser.streak.current).toBe(0);
  });
  it('updates profile/goals with optimistic concurrency and validates course ownership', async () => {
    expect((await request('/v1/me/profile', 'PATCH', { revision: 1, course: { language: 'xx', course: 'starter' }, onboarded: true })).status).toBe(200);
    expect((await request('/v1/me/profile', 'PATCH', { revision: 1, displayName: 'Stale' })).status).toBe(409);
    expect((await request('/v1/me/profile', 'PATCH', { revision: 2, goal: { language: 'xx', course: 'starter', targetStageId: 'xy:stage:1', minutesPerDay: 30 } })).status).toBe(422);
    expect((await request('/v1/me/profile', 'PATCH', { revision: 2, course: { language: 'zz', course: 'missing' } })).status).toBe(404);
  });
  it('grades learned-word reviews server-side and respects pause/resume', async () => {
    expect((await request(`${base}/reviews`, 'POST', { revision: 0, vocabId: 'word1', input: 'hello' })).status).toBe(404);
    await complete('one', 0);
    const review = await (await request(`${base}/reviews`, 'POST', { revision: 1, vocabId: 'word1', input: 'hello' })).json() as ReviewResponse;
    expect(review.answer.correct).toBe(true);
    expect(review.progress.vocab.word1!.box).toBe(2);
    expect(review.progress.xp).toBe(10);
    await request(`${base}/vocabulary`, 'PATCH', { revision: 2, vocabId: 'word1', state: 'paused' });
    expect((await request(`${base}/reviews`, 'POST', { revision: 3, vocabId: 'word1', input: 'hello' })).status).toBe(409);
  });
});

describe('writing and progress management', () => {
  it('adds a course word before any lesson and preserves its review history on repeat adds', async () => {
    const add = (revision: number, vocabId = 'word1') => request(`${base}/vocabulary`, 'POST', { revision, vocabId });
    expect((await add(0, 'not-in-catalog')).status).toBe(404);
    const first = await add(0);
    expect(first.status).toBe(200);
    const state = await first.json() as LearningResponse;
    expect(state.progress.vocab.word1).toMatchObject({ box: 1, state: 'reviewing', learnedAt: '2026-11-27' });
    expect(state.progress.lessonsDone).toEqual({});
    expect(state.progress.xp).toBe(0);
    expect((await add(0)).status).toBe(409);
    const reviewed = await (await request(`${base}/reviews`, 'POST', { revision: 1, vocabId: 'word1', input: 'hello' })).json() as ReviewResponse;
    const repeated = await (await add(2)).json() as LearningResponse;
    expect(repeated.progress.vocab.word1).toEqual(reviewed.progress.vocab.word1);
  });
  it('records self-reported writing separately from SRS, XP and test progress', async () => {
    expect((await request(`${base}/writing`, 'POST', { revision: 0, vocabId: 'word1' })).status).toBe(404);
    await complete('one', 0);
    const response = await request(`${base}/writing`, 'POST', { revision: 1, vocabId: 'word1' });
    expect(response.status).toBe(200);
    const state = await response.json() as LearningResponse;
    expect(state.progress.writing?.word1).toEqual({ attempts: 1, lastAt: '2026-11-27' });
    expect(state.progress.xp).toBe(10);
    expect(state.progress.vocab.word1?.box).toBe(1);
    expect(state.progress.tests).toEqual({});
    expect((await request(`${base}/writing`, 'POST', { revision: 1, vocabId: 'word1' })).status).toBe(409);
    expect((await request(`${base}/writing`, 'POST', { revision: 2, vocabId: 'word1', correct: true })).status).toBe(422);
  });
  it('dismisses an error and resets only the current course without resetting its revision or global streak', async () => {
    await complete('one', 0);
    const other = '/v1/courses/xy/starter';
    await request(`${other}/quests/quest-one/lessons/one/submit`, 'POST', { revision: 0, answers: input('q-one') });
    await request(`${base}/reviews`, 'POST', { revision: 1, vocabId: 'word1', input: 'incorrect' });
    const dismissed = await request(`${base}/errors`, 'PATCH', { revision: 2, key: 'w:word1' });
    expect(dismissed.status).toBe(200);
    expect((await dismissed.json() as LearningResponse).progress.errors).toEqual({});
    const reset = await request(`${base}/reset`, 'POST', { revision: 3 });
    const state = await reset.json() as LearningResponse;
    expect(state.revision).toBe(4);
    expect(state.progress.xp).toBe(0);
    expect(state.streak.current).toBe(1);
    expect((await (await request(`${other}/progress`)).json() as LearningResponse).progress.xp).toBe(10);
  });
});
