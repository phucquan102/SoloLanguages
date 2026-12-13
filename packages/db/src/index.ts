import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.ts';

export * from './schema.ts';
export { schema };
export { createRepository } from './postgres-repository.ts';
export { createAdminRepository } from './admin-repository.ts';
export { createFeedbackRepository } from './feedback-repository.ts';
export type { FeedbackRepository } from './feedback-repository.ts';
export type { AdminRepository } from './admin-repository.ts';
export type { Account, LearningState, ProfileState, Repository } from './repository.ts';

export function createDb(url: string) {
  const sql = postgres(url, { max: 10, connect_timeout: 5, idle_timeout: 20 });
  const db = drizzle(sql, { schema, casing: 'snake_case' });
  return { db, sql, close: () => sql.end({ timeout: 5 }) };
}

export type Db = ReturnType<typeof createDb>['db'];
