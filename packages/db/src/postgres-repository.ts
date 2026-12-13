import { randomUUID } from 'node:crypto';
import { and, eq, gt, isNull, lt, or, sql as query } from 'drizzle-orm';
import { emptyProgress, emptyStreak, sanitizeProfile, sanitizeProgress, sanitizeStreak } from '@solo/core';
import type { ProgressScope } from '@solo/core';
import type { Db } from './index.ts';
import type { LearningState, Repository } from './repository.ts';
import { authAttempts, sessions, userProfile, userProgress, userStreak, users } from './schema.ts';

const scopeWhere = (userId: string, scope: ProgressScope) => and(
  eq(userProgress.userId, userId), eq(userProgress.language, scope.language), eq(userProgress.course, scope.course),
);
function checked<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('Invalid persisted account state');
  return value;
}

export function createRepository(db: Db, close: () => Promise<void>): Repository {
  const readLearning = async (conn: Pick<Db, 'select'>, userId: string, scope: ProgressScope): Promise<LearningState> => {
    const [progress] = await conn.select().from(userProgress).where(scopeWhere(userId, scope));
    const [streak] = await conn.select().from(userStreak).where(eq(userStreak.userId, userId));
    return {
      progress: progress ? checked(sanitizeProgress(progress.data)) : emptyProgress(),
      streak: streak ? checked(sanitizeStreak(streak.data)) : emptyStreak(),
      revision: progress?.rev ?? 0,
    };
  };
  const createAccount = (email: string, passwordHash: string | null, displayName: string, googleSubject: string | null) =>
    db.transaction(async (tx) => {
      const [account] = await tx.insert(users).values({ id: randomUUID(), email, passwordHash, googleSubject }).onConflictDoNothing().returning();
      if (!account) return undefined;
      await tx.insert(userProfile).values({ userId: account.id, data: { version: 1, displayName, onboarded: false } });
      return account;
    });
  return {
    close,
    createAccount: (email, passwordHash, displayName) => createAccount(email, passwordHash, displayName, null),
    createGoogleAccount: (subject, email, displayName) => createAccount(email, null, displayName, subject),
    async findGoogleAccount(subject) {
      const [account] = await db.select().from(users).where(eq(users.googleSubject, subject));
      return account;
    },
    async linkGoogleAccount(userId, email, subject) {
      try {
        const [linked] = await db.update(users).set({ googleSubject: subject }).where(and(
          eq(users.id, userId), eq(users.email, email), isNull(users.suspendedAt), or(isNull(users.googleSubject), eq(users.googleSubject, subject)),
        )).returning({ id: users.id });
        return Boolean(linked);
      } catch (error) {
        // The unique identity index is the final check when two links race.
        const cause = error instanceof Error && error.cause ? error.cause : error;
        if (typeof cause === 'object' && cause !== null && 'code' in cause && cause.code === '23505') return false;
        throw error;
      }
    },
    async findAccount(email) {
      const [account] = await db.select().from(users).where(eq(users.email, email));
      return account;
    },
    createSession: (userId, tokenHash, expiresAt) => db.transaction(async (tx) => {
      const [account] = await tx.select({ suspendedAt: users.suspendedAt }).from(users).where(eq(users.id, userId)).for('update');
      if (!account || account.suspendedAt) return false;
      await tx.insert(sessions).values({ userId, tokenHash, expiresAt });
      return true;
    }),
    async findSession(tokenHash, now) {
      const [row] = await db.select({ account: users }).from(sessions)
        .innerJoin(users, eq(users.id, sessions.userId)).where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now), isNull(users.suspendedAt)));
      return row?.account;
    },
    async deleteSession(tokenHash) { await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash)); },
    async consumeAuthAttempt(key, now) {
      // Cleanup is bounded by expiry indexes; counts and window resets are atomic across workers.
      await db.delete(authAttempts).where(lt(authAttempts.expiresAt, now));
      await db.delete(sessions).where(lt(sessions.expiresAt, now));
      const expiresAt = new Date(now.getTime() + 15 * 60_000);
      const [row] = await db.insert(authAttempts).values({ key, count: 1, expiresAt })
        .onConflictDoUpdate({ target: authAttempts.key, set: { count: query`${authAttempts.count} + 1` } }).returning();
      return row!.count > 10 ? Math.max(1, Math.ceil((row!.expiresAt.getTime() - now.getTime()) / 1000)) : 0;
    },
    async readProfile(userId) {
      const [row] = await db.select().from(userProfile).where(eq(userProfile.userId, userId));
      return { data: checked(sanitizeProfile(row?.data)), revision: row!.rev };
    },
    async updateProfile(userId, revision, data) {
      const [row] = await db.update(userProfile).set({ data, rev: revision + 1, updatedAt: new Date() })
        .where(and(eq(userProfile.userId, userId), eq(userProfile.rev, revision))).returning();
      return row ? { data: checked(sanitizeProfile(row.data)), revision: row.rev } : undefined;
    },
    readLearning: (userId, scope) => db.transaction(async (tx) => {
      await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
      return readLearning(tx, userId, scope);
    }),
    updateLearning: (userId, scope, revision, change) => db.transaction(async (tx) => {
      const [account] = await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
      if (!account) throw new Error('Account no longer exists');
      const previous = await readLearning(tx, userId, scope);
      if (previous.revision !== revision) return undefined;
      const next = change(previous);
      const updatedAt = new Date();
      await tx.insert(userProgress).values({ userId, ...scope, data: next.progress, rev: revision + 1, updatedAt })
        .onConflictDoUpdate({ target: [userProgress.userId, userProgress.language, userProgress.course], set: { data: next.progress, rev: revision + 1, updatedAt } });
      await tx.insert(userStreak).values({ userId, data: next.streak, updatedAt })
        .onConflictDoUpdate({ target: userStreak.userId, set: { data: next.streak, rev: query`${userStreak.rev} + 1`, updatedAt } });
      return { ...next, revision: revision + 1 };
    }),
  };
}
