import { adminAccountParams, adminListParams, adminStatusInput } from '@solo/api-contract/admin';
import type { AdminOverview } from '@solo/api-contract/admin';
import type { AdminRepository, FeedbackRepository } from '@solo/db';
import { Hono } from 'hono';
import { ApiError } from '../errors.ts';
import { body } from '../http.ts';
import { feedbackRoutes } from './feedback.ts';
import { canAccessAdmin } from '../sessions.ts';
import type { Env } from '../env.ts';
import type { ApiEnv } from '../types.ts';

interface AdminServices {
  readonly env: Pick<Env, 'ADMIN_ACCOUNT_IDS' | 'STUDY_TIME_ZONE'>;
  readonly now: () => Date;
  readonly feedback: FeedbackRepository | undefined;
  readonly repository: AdminRepository | undefined;
}

const pageSize = 20;
const dayMs = 86_400_000;

export function adminRoutes({ env, now, repository, feedback }: AdminServices) {
  const app = new Hono<ApiEnv>();
  const studyDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: env.STUDY_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  });

  app.use('*', async (c, next) => {
    const account = c.get('account');
    if (!account) throw new ApiError(401, 'unauthenticated', 'Sign in to continue');
    if (!canAccessAdmin(account.id, env)) throw new ApiError(403, 'admin_forbidden', 'Administrator access required');
    await next();
  });
  app.route('/feedback', feedbackRoutes({ feedback, now }, 'admin'));
  app.get('/overview', async (c) => {
    const params = adminListParams.safeParse(c.req.query());
    if (!params.success) throw new ApiError(422, 'invalid_page', 'Invalid user filters');
    if (!repository) throw new ApiError(503, 'admin_unavailable', 'Administration data unavailable');

    const page = params.data.page ?? 1;
    const throughDate = studyDate.format(now());
    const sinceDate = new Date(Date.parse(`${throughDate}T00:00:00Z`) - 6 * dayMs).toISOString().slice(0, 10);
    const { q, status } = params.data;
    const snapshot = await repository.snapshot({
      sinceDate, throughDate, limit: pageSize, offset: (page - 1) * pageSize,
      ...(q ? { q } : {}), ...(status ? { status } : {}),
    });
    const overview: AdminOverview = {
      accounts: snapshot.accounts,
      matchingAccounts: snapshot.matchingAccounts,
      learnersWithProgress: snapshot.learnersWithProgress,
      activeLearners: snapshot.activeLearners,
      users: snapshot.users.map(({ id, email, displayName, createdAt, lastStudyOn, coursesWithProgress, suspendedAt }) => ({
        id, email, displayName, createdAt: createdAt.toISOString(), lastStudyOn, coursesWithProgress,
        suspendedAt: suspendedAt?.toISOString() ?? null, protected: canAccessAdmin(id, env),
      })),
      page, pageSize,
    };
    return c.json(overview);
  });
  app.patch('/users/:userId/status', async (c) => {
    const route = adminAccountParams.safeParse(c.req.param());
    if (!route.success) throw new ApiError(404, 'account_not_found', 'Account not found');
    const { userId } = route.data;
    if (canAccessAdmin(userId, env)) throw new ApiError(403, 'protected_account', 'Administrator accounts are protected');
    if (!repository) throw new ApiError(503, 'admin_unavailable', 'Administration data unavailable');
    const { suspended } = await body(c, adminStatusInput);
    const result = await repository.setSuspension(userId, c.get('account')!.id, suspended, now());
    if (!result) throw new ApiError(404, 'account_not_found', 'Account not found');
    return c.json({ suspendedAt: result.suspendedAt?.toISOString() ?? null });
  });
  return app;
}
