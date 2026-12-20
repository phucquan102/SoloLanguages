import { accountContextHeader } from '@solo/api-contract/account-context';
import type { ErrorResponse } from '@solo/api-contract';
import { Hono } from 'hono';
import type { Context } from 'hono';
import { cors } from 'hono/cors';
import { bodyLimit } from 'hono/body-limit';
import { HTTPException } from 'hono/http-exception';
import { requestId } from 'hono/request-id';
import { secureHeaders } from 'hono/secure-headers';
import { healthRoutes } from './routes/health.ts';
import { authRoutes } from './routes/auth.ts';
import { requireAccountContext, sessionAccess, tokenHash } from './sessions.ts';
import { studyRoutes } from './routes/study.ts';
import { adminRoutes } from './routes/admin.ts';
import { writingFeedbackRoutes } from './routes/writing-feedback.ts';
import { feedbackRoutes } from './routes/feedback.ts';
import type { AdminRepository, FeedbackRepository } from '@solo/db';
import { ApiError } from './errors.ts';
import type { ApiEnv, Services } from './types.ts';

export interface AppDeps extends Services {
  ping(): Promise<void>;
  readyTimeoutMs?: number;
  admin?: AdminRepository;
  feedback?: FeedbackRepository;
  /** Transport peer address. Forwarded headers are never trusted here. */
  clientAddress?: (c: Context) => string;
}

export function createApp(deps: AppDeps) {
  const { env, ping, repository, courses, now, readyTimeoutMs = 2000 } = deps;
  const app = new Hono<ApiEnv>();
  const quiet = env.NODE_ENV === 'test';
  const session = sessionAccess(deps);
  const fail = (c: { get(key: 'requestId'): string }, code: string, message: string): ErrorResponse => ({
    error: { code, message, requestId: c.get('requestId') },
  });
  app.use(requestId());
  // Log no URL/query, cookies, passwords, or request bodies.
  if (!quiet) app.use(async (c, next) => {
    const start = performance.now();
    await next();
    console.log(JSON.stringify({ requestId: c.get('requestId'), method: c.req.method, status: c.res.status, durationMs: Math.round(performance.now() - start) }));
  });
  app.use(secureHeaders());
  app.use(async (c, next) => {
    // Every API response is origin-only, including session failures and CORS preflights.
    c.header('Cache-Control', 'no-store');
    await next();
  });
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true, allowMethods: ['GET', 'POST', 'PATCH', 'OPTIONS'], allowHeaders: ['Content-Type', accountContextHeader], exposeHeaders: ['X-Request-Id', 'Retry-After'] }));
  app.use('/v1/*', async (c, next) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(c.req.method) && c.req.header('Origin') !== env.CORS_ORIGIN) {
      throw new ApiError(403, 'origin_forbidden', 'Request origin is not allowed');
    }
    await next();
  });
  app.use('/v1/*', bodyLimit({ maxSize: 128 * 1024, onError: () => { throw new ApiError(413, 'body_too_large', 'Request body is too large'); } }));
  app.route('/health', healthRoutes({ ping, readyTimeoutMs }));
  app.get('/v1/courses', (c) => c.json({ courses: courses.map((course) => ({
    language: course.language, course: course.course, manifest: course.module.manifest,
    stages: course.index.stages, units: [...course.index.units.values()].filter((unit) => course.index.stages.some((stage) => stage.id === unit.stageId)),
    days: course.index.days, lessonCount: course.index.lessons.size,
  })) }));
  app.use('/v1/auth/*', async (c, next) => {
    const oauthCallback = c.req.method === 'GET' && c.req.path === '/v1/auth/google/callback';
    if (oauthCallback || (c.req.method === 'POST' && c.req.path !== '/v1/auth/logout')) {
      const retry = await repository.consumeAuthAttempt(tokenHash(`peer:${deps.clientAddress?.(c) ?? 'unknown'}`), now());
      if (retry) { c.header('Retry-After', String(retry)); throw new ApiError(429, 'rate_limited', 'Too many attempts; try again later'); }
    }
    await next();
  });
  app.route('/v1/auth', authRoutes(deps));
  app.use('/v1/*', async (c, next) => {
    const account = await session.account(c);
    if (!account) throw new ApiError(401, 'unauthenticated', 'Sign in to continue');
    const expected = c.req.header(accountContextHeader);
    // An unbound GET /me is the bootstrap. All other private handlers require a bound account.
    if (expected !== undefined || c.req.path !== '/v1/me' || !['GET', 'HEAD'].includes(c.req.method)) {
      requireAccountContext(expected, account);
    }
    c.set('account', account);
    await next();
  });
  app.route('/v1/admin', adminRoutes({ env, now, repository: deps.admin, feedback: deps.feedback }));
  app.route('/v1/feedback', feedbackRoutes({ now, feedback: deps.feedback }, 'learner'));
  app.route('/v1/topik-writing-feedback', writingFeedbackRoutes(deps));
  app.route('/v1', studyRoutes(deps));
  app.notFound((c) => c.json(fail(c, 'not_found', 'Not found'), 404));
  app.onError((error, c) => {
    if (error instanceof ApiError) return c.json(fail(c, error.code, error.message), error.status);
    if (error instanceof HTTPException) return c.json(fail(c, 'http_error', 'Request could not be processed'), error.status);
    if (!quiet) {
      // Database errors can include bound parameters such as private message bodies.
      const cause: unknown = error.cause;
      const code = cause && typeof cause === 'object' && 'code' in cause &&
        typeof cause.code === 'string' && /^[A-Z0-9]{5}$/u.test(cause.code) ? cause.code : undefined;
      console.error(JSON.stringify({ requestId: c.get('requestId'), error: error.name, ...(code ? { code } : {}) }));
    }
    return c.json(fail(c, 'internal_error', 'Internal server error'), 500);
  });
  return app;
}
