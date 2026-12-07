import type { HealthResponse, ReadyResponse } from '@solo/api-contract';
import { Hono } from 'hono';

export interface HealthDeps {
  ping(): Promise<void>;
  readyTimeoutMs: number;
}

export const healthRoutes = ({ ping, readyTimeoutMs }: HealthDeps) =>
  new Hono()
    // Liveness: the process is up. Must not touch the database.
    .get('/', (c) => c.json({ status: 'ok' } satisfies HealthResponse))
    // Readiness: the database answers within the timeout.
    .get('/ready', async (c) => {
      const timeout = AbortSignal.timeout(readyTimeoutMs);
      const timedOut = new Promise<never>((_, reject) =>
        timeout.addEventListener('abort', () => reject(timeout.reason), { once: true }),
      );
      try {
        await Promise.race([ping(), timedOut]);
        return c.json({ status: 'ready' } satisfies ReadyResponse);
      } catch (error) {
        console.error('readiness check failed', error);
        return c.json({ status: 'unavailable' } satisfies ReadyResponse, 503);
      }
    });
