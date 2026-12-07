import type { RequestIdVariables } from 'hono/request-id';
import type { Account, Repository } from '@solo/db';
import type { StudyCourse } from '@solo/course-catalog';
import type { Env } from './env.ts';

export type ApiEnv = { Variables: RequestIdVariables & { account: Account } };
export interface Services {
  env: Env;
  repository: Repository;
  courses: readonly StudyCourse[];
  now(): Date;
}
