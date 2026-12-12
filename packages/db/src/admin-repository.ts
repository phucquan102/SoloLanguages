import { countDistinct, desc, eq, sql } from 'drizzle-orm';
import type { Db } from './index.ts';
import { userProfile, userProgress, userStreak, users } from './schema.ts';

interface AdminQuery {
  readonly offset: number;
  readonly limit: number;
  readonly sinceDate: string;
  readonly throughDate: string;
}

interface AdminUser {
  readonly id: string;
  readonly email: string;
  readonly displayName: string | null;
  readonly createdAt: Date;
  readonly lastStudyOn: string | null;
  readonly coursesWithProgress: number;
}

export interface AdminRepository {
  snapshot(query: AdminQuery): Promise<{
    readonly accounts: number;
    readonly learnersWithProgress: number;
    readonly activeLearners: number;
    readonly users: readonly AdminUser[];
  }>;
}

export function createAdminRepository(db: Db): AdminRepository {
  const storedDate = sql`${userStreak.data} ->> 'lastDate'`;
  const lastStudyOn = sql<string | null>`case when ${storedDate} ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then ${storedDate} end`;
  const coursesWithProgress = sql<number>`(
    select count(*) from ${userProgress} where ${userProgress.userId} = ${users.id}
  )`.mapWith(Number);

  return {
    snapshot: ({ offset, limit, sinceDate, throughDate }) => db.transaction(async (tx) => {
      const [accountTotals] = await tx.select({
        accounts: sql<number>`count(*)`.mapWith(Number),
        activeLearners: sql<number>`count(*) filter (where ${lastStudyOn} between ${sinceDate} and ${throughDate})`.mapWith(Number),
      }).from(users).leftJoin(userStreak, eq(userStreak.userId, users.id));
      const [progressTotals] = await tx.select({ learnersWithProgress: countDistinct(userProgress.userId) }).from(userProgress);
      const entries = await tx.select({
        id: users.id, email: users.email, createdAt: users.createdAt,
        displayName: sql<string | null>`nullif(${userProfile.data} ->> 'displayName', '')`,
        lastStudyOn, coursesWithProgress,
      }).from(users)
        .leftJoin(userProfile, eq(userProfile.userId, users.id))
        .leftJoin(userStreak, eq(userStreak.userId, users.id))
        .orderBy(desc(users.createdAt), desc(users.id)).limit(limit).offset(offset);

      return {
        accounts: accountTotals!.accounts,
        activeLearners: accountTotals!.activeLearners,
        learnersWithProgress: progressTotals!.learnersWithProgress,
        users: entries,
      };
    }, { isolationLevel: 'repeatable read', accessMode: 'read only' }),
  };
}
