import { serve } from '@hono/node-server';
import { getConnInfo } from '@hono/node-server/conninfo';
import { createAdminRepository, createDb, createFeedbackRepository, createRepository } from '@solo/db';
import { loadStudyCourses } from '@solo/course-catalog';
import { isIP } from 'node:net';
import { createApp } from './app.ts';
import { parseEnv } from './env.ts';
import { createWebApp } from './web.ts';

const env = parseEnv();
const { db, sql, close } = createDb(env.DATABASE_URL);
const courses = await loadStudyCourses();
const api = createApp({
  env, repository: createRepository(db, close), admin: createAdminRepository(db), feedback: createFeedbackRepository(db), courses, now: () => new Date(),
  // Allow a cold hosted database connection to finish before marking the web service unready.
  ...(env.WEB_ROOT ? { readyTimeoutMs: 8000 } : {}),
  clientAddress: (c) => {
    const peer = getConnInfo(c).remote.address ?? 'unknown';
    const forwarded = c.req.header('X-Real-IP');
    return env.TRUSTED_PROXY_IPS.includes(peer) && forwarded && isIP(forwarded) ? forwarded : peer;
  },
  ping: async () => {
    const [row] = await sql`select to_regclass('public.users') is not null
      and to_regclass('public.sessions') is not null and to_regclass('public.auth_attempts') is not null
      and to_regclass('public.user_profile') is not null and to_regclass('public.user_progress') is not null
      and to_regclass('public.user_streak') is not null
      and to_regclass('public.account_moderation') is not null
      and to_regclass('public.feedback_threads') is not null
      and to_regclass('public.feedback_messages') is not null as ready`;
    if (!row?.ready) throw new Error('Apply database migrations before serving traffic');
  },
});

const app = env.WEB_ROOT ? createWebApp(api, env.WEB_ROOT) : api;
const server = serve({ fetch: app.fetch, hostname: env.HOST, port: env.PORT }, ({ port }) => {
  console.log(`api listening on :${port} (${env.NODE_ENV})`);
});

// Stop accepting connections, let in-flight requests finish, then release the DB pool.
let stopping = false;
async function shutdown(signal: string) {
  if (stopping) return;
  stopping = true;
  console.log(`${signal} received, shutting down`);
  const forced = setTimeout(() => process.exit(1), 10_000).unref();
  const drained = new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  if ('closeIdleConnections' in server) server.closeIdleConnections();
  try {
    await drained;
    await close();
    clearTimeout(forced);
  } catch (error) {
    console.error('Shutdown failed', error);
    process.exitCode = 1;
  }
}
process.once('SIGTERM', () => void shutdown('SIGTERM'));
process.once('SIGINT', () => void shutdown('SIGINT'));
