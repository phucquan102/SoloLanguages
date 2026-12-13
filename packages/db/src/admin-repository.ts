import { and, countDistinct, desc, eq, ilike, isNotNull, isNull, or, sql } from 'drizzle-orm';
import type { Db } from './index.ts';
import { accountModeration, sessions, userProfile, userProgress, userStreak, users } from './schema.ts';

interface AdminQuery {
  readonly offset: number;
  readonly limit: number;
  readonly sinceDate: string;
  readonly throughDate: string;
  readonly q?: string;
  readonly status?: 'active' | 'suspended';
}

interface AdminUser {
  readonly id: string;
  readonly email: string;
  readonly displayName: string | null;
  readonly createdAt: Date;
  readonly suspendedAt: Date | null;
  readonly lastStudyOn: string | null;
  readonly coursesWithProgress: number;
}

export interface AdminRepository {
  snapshot(query: AdminQuery): Promise<{
    readonly accounts: number;
    readonly matchingAccounts: number;
    readonly learnersWithProgress: number;
    readonly activeLearners: number;
    readonly users: readonly AdminUser[];
  }>;
  setSuspension(userId: string, adminId: string, suspended: boolean, now: Date): Promise<{ suspendedAt: Date | null } | undefined>;
}

export function createAdminRepository(db: Db): AdminRepository {
  const storedDate = sql`${userStreak.data} ->> 'lastDate'`;
  const lastStudyOn = sql<string | null>`case when ${storedDate} ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then ${storedDate} end`;
  const coursesWithProgress = sql<number>`(
    select count(*) from ${userProgress} where ${userProgress.userId} = ${users.id}
  )`.mapWith(Number);

  const displayName = sql<string | null>`nullif(${userProfile.data} ->> 'displayName', '')`;
  return {
    snapshot: ({ offset, limit, sinceDate, throughDate, q, status }) => db.transaction(async (tx) => {
      const [accountTotals] = await tx.select({
        accounts: sql<number>`count(*)`.mapWith(Number),
        activeLearners: sql<number>`count(*) filter (where ${lastStudyOn} between ${sinceDate} and ${throughDate})`.mapWith(Number),
      }).from(users).leftJoin(userStreak, eq(userStreak.userId, users.id));
      const [progressTotals] = await tx.select({ learnersWithProgress: countDistinct(userProgress.userId) }).from(userProgress);
      const search = (term: string) => {
        const pattern = '%' + term.replace(/[\\%_]/gu, '\\$&') + '%';
        return or(ilike(users.email, pattern), ilike(displayName, pattern), eq(users.id, term));
      };
      const filter = and(
        q ? search(q) : undefined,
        status === 'active' ? isNull(users.suspendedAt) : status === 'suspended' ? isNotNull(users.suspendedAt) : undefined,
      );
      const matching = filter ? (await tx.select({ total: sql<number>`count(*)`.mapWith(Number) }).from(users)
        .leftJoin(userProfile, eq(userProfile.userId, users.id)).where(filter))[0]!.total : accountTotals!.accounts;
      const entries = await tx.select({
        id: users.id, email: users.email, createdAt: users.createdAt,
        displayName, suspendedAt: users.suspendedAt,
        lastStudyOn, coursesWithProgress,
      }).from(users)
        .leftJoin(userProfile, eq(userProfile.userId, users.id))
        .leftJoin(userStreak, eq(userStreak.userId, users.id))
        .where(filter).orderBy(desc(users.createdAt), desc(users.id)).limit(limit).offset(offset);

      return {
        accounts: accountTotals!.accounts,
        matchingAccounts: matching,
        activeLearners: accountTotals!.activeLearners,
        learnersWithProgress: progressTotals!.learnersWithProgress,
        users: entries,
      };
    }, { isolationLevel: 'repeatable read', accessMode: 'read only' }),
    setSuspension: (userId, adminId, suspended, now) => db.transaction(async (tx) => {
      const [account] = await tx.select({ suspendedAt: users.suspendedAt }).from(users).where(eq(users.id, userId)).for('update');
      if (!account) return undefined;
      if (Boolean(account.suspendedAt) === suspended) return account;
      const suspendedAt = suspended ? now : null;
      await tx.update(users).set({ suspendedAt }).where(eq(users.id, userId));
      if (suspended) await tx.delete(sessions).where(eq(sessions.userId, userId));
      await tx.insert(accountModeration).values({ userId, adminId, action: suspended ? 'suspend' : 'restore', createdAt: now });
      return { suspendedAt };
    }),
  };
}
