import { adminListParams } from '@solo/api-contract/admin';
import type { AdminOverview } from '@solo/api-contract/admin';
import type { AdminRepository } from '@solo/db';
import { Hono } from 'hono';
import { ApiError } from '../errors.ts';
import type { Env } from '../env.ts';
import type { ApiEnv } from '../types.ts';

interface AdminServices {
  readonly env: Pick<Env, 'ADMIN_ACCOUNT_IDS' | 'STUDY_TIME_ZONE'>;
  readonly now: () => Date;
  readonly repository: AdminRepository | undefined;
}

const pageSize = 20;
const dayMs = 86_400_000;

export function adminRoutes({ env, now, repository }: AdminServices) {
  const app = new Hono<ApiEnv>();
  const administrators = new Set(env.ADMIN_ACCOUNT_IDS);
  const studyDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: env.STUDY_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  });

  app.use('*', async (c, next) => {
    const account = c.get('account');
    if (!account) throw new ApiError(401, 'unauthenticated', 'Sign in to continue');
    if (!administrators.has(account.id)) throw new ApiError(403, 'admin_forbidden', 'Administrator access required');
    await next();
  });
  app.get('/overview', async (c) => {
    const params = adminListParams.safeParse(c.req.query());
    if (!params.success) throw new ApiError(422, 'invalid_page', 'Invalid page number');
    if (!repository) throw new ApiError(503, 'admin_unavailable', 'Administration data unavailable');

    const page = params.data.page ?? 1;
    const throughDate = studyDate.format(now());
    const sinceDate = new Date(Date.parse(`${throughDate}T00:00:00Z`) - 6 * dayMs).toISOString().slice(0, 10);
    const snapshot = await repository.snapshot({ sinceDate, throughDate, limit: pageSize, offset: (page - 1) * pageSize });
    const overview: AdminOverview = {
      accounts: snapshot.accounts,
      learnersWithProgress: snapshot.learnersWithProgress,
      activeLearners: snapshot.activeLearners,
      users: snapshot.users.map(({ id, email, displayName, createdAt, lastStudyOn, coursesWithProgress }) => ({
        id, email, displayName, createdAt: createdAt.toISOString(), lastStudyOn, coursesWithProgress,
      })),
      page, pageSize,
    };
    return c.json(overview);
  });
  return app;
}
