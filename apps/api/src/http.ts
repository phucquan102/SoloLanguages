import type { Context } from 'hono';
import type { z } from 'zod';
import { ApiError } from './errors.ts';

export async function body<T>(c: Context, schema: z.ZodType<T>): Promise<T> {
  if (c.req.header('Content-Type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') {
    throw new ApiError(415, 'json_required', 'Content-Type must be application/json');
  }
  let data: unknown;
  try { data = await c.req.json(); } catch { throw new ApiError(400, 'invalid_json', 'Invalid JSON body'); }
  const result = schema.safeParse(data);
  if (!result.success) throw new ApiError(422, 'invalid_body', 'Request body does not match the API contract');
  return result.data;
}
