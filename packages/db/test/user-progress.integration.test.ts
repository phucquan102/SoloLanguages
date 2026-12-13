import { randomUUID } from 'node:crypto';
import { eq, inArray } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { progressReducer, recordStudy } from '@solo/core';
import { accountModeration, createFeedbackRepository, createAdminRepository, createDb, createRepository, sessions, userProgress, users } from '../src/index.ts';

// Explicit opt-in: never run migrations or fixtures against the application DATABASE_URL.
const url = process.env.TEST_DATABASE_URL;
describe.skipIf(!url)('PostgreSQL account and learning persistence', () => {
  const { db, close } = createDb(url ?? 'postgres://unused');
  const repository = createRepository(db, close);
  const email = `test-${randomUUID()}@example.com`;
  let userId: string;
  const scope = { language: 'xx', course: 'starter' };
  beforeAll(async () => {
    await migrate(db, { migrationsFolder: new URL('../migrations', import.meta.url).pathname });
    const account = await repository.createAccount(email, 'test-hash', 'Learner');
    userId = account!.id;
  });
  afterAll(async () => {
    if (userId) await db.delete(users).where(eq(users.id, userId));
    await close();
  });
  it('creates a profile and prevents duplicate account registration', async () => {
    expect((await repository.readProfile(userId)).data.displayName).toBe('Learner');
    expect(await repository.createAccount(email, 'another', 'Duplicate')).toBeUndefined();
    expect((await repository.findAccount(email))?.id).toBe(userId);
  });
  it('keeps Google identities unique and links to an existing account without replacing its password', async () => {
    const subject = randomUUID();
    const otherEmail = `google-${randomUUID()}@example.com`;
    const raced = await Promise.all([
      repository.createGoogleAccount(subject, otherEmail, 'Google Learner'),
      repository.createGoogleAccount(subject, otherEmail, 'Google Learner'),
    ]);
    expect(raced.filter(Boolean)).toHaveLength(1);
    const google = (await repository.findGoogleAccount(subject))!;
    try {
      expect(google).toMatchObject({ email: otherEmail, passwordHash: null });
      expect(await repository.linkGoogleAccount(userId, email, subject)).toBe(false);
      expect(await repository.createGoogleAccount(randomUUID(), email, 'Duplicate')).toBeUndefined();
      const linkedSubject = randomUUID();
      expect(await repository.linkGoogleAccount(userId, email, linkedSubject)).toBe(true);
      expect(await repository.findGoogleAccount(linkedSubject)).toMatchObject({ id: userId, passwordHash: 'test-hash' });
      expect(await repository.linkGoogleAccount(userId, email, randomUUID())).toBe(false);
    } finally {
      await db.delete(users).where(eq(users.id, google.id));
    }
  });
  it('persists and revokes hashed sessions and rejects expired sessions', async () => {
    const tokenHash = randomUUID();
    await repository.createSession(userId, tokenHash, new Date('2030-01-01'));
    expect((await repository.findSession(tokenHash, new Date('2026-01-01')))?.id).toBe(userId);
    expect(await repository.findSession(tokenHash, new Date('2031-01-01'))).toBeUndefined();
    await repository.deleteSession(tokenHash);
    expect(await repository.findSession(tokenHash, new Date('2026-01-01'))).toBeUndefined();
  });
  it('allows exactly one writer for the same revision, including a concurrent first write', async () => {
    const change = (state: Awaited<ReturnType<typeof repository.readLearning>>) => ({ ...state,
      progress: progressReducer(state.progress, { type: 'lesson-completed', lessonId: 'lesson1', quest: { id: 'quest1', xp: 10, lessonIds: ['lesson1'] }, at: '2026-11-27' }),
      streak: recordStudy(state.streak, '2026-11-27'),
    });
    const attempts = await Promise.all([repository.updateLearning(userId, scope, 0, change), repository.updateLearning(userId, scope, 0, change)]);
    expect(attempts.filter(Boolean)).toHaveLength(1);
    const saved = await repository.readLearning(userId, scope);
    expect(saved.progress.xp).toBe(10);
    expect(saved.revision).toBe(1);
    expect(saved.streak.current).toBe(1);
    const [row] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
    expect(row?.updatedAt).toBeInstanceOf(Date);
  });
  it('shares streaks across course writes without overwriting course progress', async () => {
    const other = { language: 'xy', course: 'starter' };
    await Promise.all([scope, other].map(async (course) => {
      const state = await repository.readLearning(userId, course);
      return repository.updateLearning(userId, course, state.revision, (previous) => ({ ...previous, streak: recordStudy(previous.streak, '2026-11-28') }));
    }));
    expect((await repository.readLearning(userId, scope)).streak.current).toBe(2);
    expect((await repository.readLearning(userId, other)).streak.current).toBe(2);
    expect((await repository.readLearning(userId, other)).progress.xp).toBe(0);
    expect((await repository.readLearning(userId, scope)).progress.xp).toBe(10);
  });
  it('rolls back both records when a learning transition fails', async () => {
    const before = await repository.readLearning(userId, scope);
    await expect(repository.updateLearning(userId, scope, before.revision, () => { throw new Error('stop'); })).rejects.toThrow('stop');
    expect(await repository.readLearning(userId, scope)).toEqual(before);
  });
  it('uses compare-and-swap for profile changes', async () => {
    const previous = await repository.readProfile(userId);
    const attempts = await Promise.all(['Alice', 'Bob'].map((displayName) => repository.updateProfile(userId, previous.revision, { ...previous.data, displayName })));
    expect(attempts.filter(Boolean)).toHaveLength(1);
  });
  it('enforces a shared attempt window atomically', async () => {
    const key = randomUUID();
    const now = new Date('2026-11-27T00:00:00Z');
    const attempts = await Promise.all(Array.from({ length: 12 }, () => repository.consumeAuthAttempt(key, now)));
    expect(attempts.filter((seconds) => seconds === 0)).toHaveLength(10);
    expect(attempts.filter((seconds) => seconds > 0)).toHaveLength(2);
    expect(await repository.consumeAuthAttempt(key, new Date(now.getTime() + 901_000))).toBe(0);
  });
  it('round-trips weighted exam history without a progress schema reset',async()=>{
    const examScope={language:'xx',course:'exam-history'};
    const saved=await repository.updateLearning(userId,examScope,0,previous=>({...previous,progress:progressReducer(previous.progress,{type:'test-submitted',testId:'exam',correct:25,total:70,passed:true,wrongQuestionIds:['missed'],at:'2026-12-02',examScore:{points:80,maxPoints:200,requiredPoints:80}})}));
    const loaded=await repository.readLearning(userId,examScope);
    expect(loaded.progress).toEqual(saved!.progress);
    expect(loaded.progress.tests.exam).toMatchObject({lastExamScore:{points:80,maxPoints:200,requiredPoints:80},bestExamScore:{points:80,maxPoints:200,requiredPoints:80},passed:true});
  });
  it('paginates an admin snapshot and counts learners within the inclusive activity window', async () => {
    const first = (await repository.createAccount(`admin-recent-${randomUUID()}@example.com`, 'private-hash', 'Recent learner'))!;
    const second = (await repository.createAccount(`admin-older-${randomUUID()}@example.com`, 'private-hash', 'Older learner'))!;
    try {
      await db.update(users).set({ createdAt: new Date('2099-06-07T00:00:00Z') }).where(eq(users.id, first.id));
      await db.update(users).set({ createdAt: new Date('2099-06-06T00:00:00Z') }).where(eq(users.id, second.id));
      const progressChange = (date: string) => (previous: Awaited<ReturnType<typeof repository.readLearning>>) =>
        ({ ...previous, streak: recordStudy(previous.streak, date) });
      await repository.updateLearning(first.id, scope, 0, progressChange('2099-06-01'));
      await repository.updateLearning(first.id, { language: 'ko', course: 'starter' }, 0, progressChange('2099-06-01'));
      await repository.updateLearning(second.id, scope, 0, progressChange('2099-06-08'));

      const admin = createAdminRepository(db);
      const query = { sinceDate: '2099-06-01', throughDate: '2099-06-07', limit: 1 };
      const [firstPage, secondPage] = await Promise.all([
        admin.snapshot({ ...query, offset: 0 }), admin.snapshot({ ...query, offset: 1 }),
      ]);
      expect(firstPage.accounts).toBeGreaterThanOrEqual(2);
      expect(firstPage.learnersWithProgress).toBeGreaterThanOrEqual(2);
      expect(firstPage.activeLearners).toBe(1);
      expect(firstPage.users).toEqual([{
        id: first.id, email: first.email, displayName: 'Recent learner', createdAt: new Date('2099-06-07T00:00:00Z'),
        lastStudyOn: '2099-06-01', coursesWithProgress: 2, suspendedAt: null,
      }]);
      expect(secondPage.users[0]).toMatchObject({ id: second.id, lastStudyOn: '2099-06-08', coursesWithProgress: 1 });
    } finally {
      await db.delete(users).where(inArray(users.id, [first.id, second.id]));
    }
  });
  it('revokes all sessions on suspension, races sign-in safely and preserves progress after restore', async () => {
    const admin = createAdminRepository(db);
    const owner = (await repository.createAccount(`owner-${randomUUID()}@example.com`, 'owner-hash', 'Owner'))!;
    const learner = (await repository.createAccount(`blocked-${randomUUID()}@example.com`, 'hash', 'Người học 100%'))!;
    const now = new Date('2026-12-13T00:00:00Z');
    const expiresAt = new Date('2030-01-01');
    const tokens = [randomUUID(), randomUUID(), randomUUID()];
    try {
      const initial = await repository.updateLearning(learner.id, scope, 0, (state) => state);
      for (const token of tokens.slice(0, 2)) expect(await repository.createSession(learner.id, token, expiresAt)).toBe(true);
      await Promise.all([
        repository.createSession(learner.id, tokens[2]!, expiresAt),
        admin.setSuspension(learner.id, owner.id, true, now),
      ]);
      expect(await db.select().from(sessions).where(eq(sessions.userId, learner.id))).toHaveLength(0);
      for (const token of tokens) expect(await repository.findSession(token, now)).toBeUndefined();
      expect(await repository.createSession(learner.id, randomUUID(), expiresAt)).toBe(false);
      expect(await repository.linkGoogleAccount(learner.id, learner.email, randomUUID())).toBe(false);
      const filtered = await admin.snapshot({
        offset: 0, limit: 20, sinceDate: '2026-12-07', throughDate: '2026-12-13', q: '100%', status: 'suspended',
      });
      expect(filtered.matchingAccounts).toBe(1);
      expect(filtered.users[0]).toMatchObject({ id: learner.id, suspendedAt: now });
      expect(await admin.setSuspension(learner.id, owner.id, true, new Date(now.getTime() + 10))).toEqual({ suspendedAt: now });
      expect(await admin.setSuspension(learner.id, owner.id, false, now)).toEqual({ suspendedAt: null });
      expect(await repository.createSession(learner.id, randomUUID(), expiresAt)).toBe(true);
      expect(await repository.readLearning(learner.id, scope)).toEqual(initial);
      const log = await db.select().from(accountModeration).where(eq(accountModeration.userId, learner.id));
      expect(log.map((row) => row.action).sort()).toEqual(['restore', 'suspend']);
      expect(log.every((row) => row.adminId === owner.id)).toBe(true);
    } finally {
      await db.delete(users).where(inArray(users.id, [owner.id, learner.id]));
    }
  });

  it('deduplicates retried feedback, persists replies and isolates history between learners', async () => {
    const feedback = createFeedbackRepository(db);
    const learner = (await repository.createAccount(`feedback-${randomUUID()}@example.com`, 'hash', 'Learner'))!;
    const other = (await repository.createAccount(`feedback-${randomUUID()}@example.com`, 'hash', 'Other learner'))!;
    const createdAt = new Date('2026-12-13T00:00:00Z');
    const input = { userId: learner.id, author: 'learner' as const, body: 'Góp ý riêng', clientId: randomUUID(), createdAt };
    try {
      expect(await feedback.send({ ...input, author: 'admin' })).toEqual({ kind: 'missing' });
      const [first, retry] = await Promise.all([feedback.send(input), feedback.send(input)]);
      expect(first.kind).toBe('saved');
      expect(retry).toEqual(first);
      expect(await feedback.send({ ...input, body: 'Nội dung khác' })).toEqual({ kind: 'conflict' });
      expect(await feedback.history(other.id, 40)).toHaveLength(0);
      await feedback.send({ ...input, userId: other.id, body: 'Tin của tài khoản thứ hai' });
      const response = await feedback.send({ ...input, author: 'admin', body: 'Cảm ơn bạn', createdAt: new Date(createdAt.getTime() + 1) });
      expect(response.kind).toBe('saved');
      const history = await feedback.history(learner.id, 40);
      expect(history.map(({ body }) => body)).toEqual(['Cảm ơn bạn', 'Góp ý riêng']);
      expect(await feedback.history(learner.id, 40, history[0]!.id)).toEqual(history.slice(1));
      expect(await feedback.history(other.id, 40)).toMatchObject([{ body: 'Tin của tài khoản thứ hai' }]);
      expect((await feedback.inbox(10, 0)).find((thread) => thread.userId === learner.id)?.lastAuthor).toBe('admin');
      for (let index = 0; index < 14; index += 1) {
        expect((await feedback.send({ ...input, clientId: randomUUID() })).kind).toBe('saved');
      }
      expect((await feedback.send({ ...input, clientId: randomUUID() })).kind).toBe('limited');
      expect(await feedback.send(input)).toEqual(first);
    } finally {
      await db.delete(users).where(inArray(users.id, [learner.id, other.id]));
    }
  });

  it('cascades account deletion to learning state and sessions', async () => {
    const account = await repository.createAccount(`cascade-${randomUUID()}@example.com`, 'hash', 'Temporary');
    await repository.createSession(account!.id, randomUUID(), new Date('2030-01-01'));
    await repository.updateLearning(account!.id, scope, 0, (previous) => previous);
    await db.delete(users).where(eq(users.id, account!.id));
    expect(await db.select().from(sessions).where(eq(sessions.userId, account!.id))).toHaveLength(0);
    expect(await db.select().from(userProgress).where(eq(userProgress.userId, account!.id))).toHaveLength(0);
  });
});
