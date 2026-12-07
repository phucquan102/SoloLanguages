import { z } from 'zod';
import { isIP } from 'node:net';

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  PORT: z.coerce.number().int().min(1).max(65535).default(8787),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().default('127.0.0.1'),
  WEB_ROOT: z.string().trim().min(1).optional(),
  TRUSTED_PROXY_IPS: z.string().default('').transform((value) => value.split(',').map((ip) => ip.trim()).filter(Boolean))
    .refine((ips) => ips.every((ip) => isIP(ip) !== 0), 'Trusted proxies must be explicit IP addresses'),
  CORS_ORIGIN: z.url().default('http://127.0.0.1:5173').refine((value) => {
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) && url.origin === value;
    } catch { return false; }
  }, 'CORS_ORIGIN must be an HTTP(S) origin without a trailing slash, credentials or path'),
  STUDY_TIME_ZONE: z.string().default('Asia/Ho_Chi_Minh').refine((value) => {
    try { new Intl.DateTimeFormat('en', { timeZone: value }); return true; } catch { return false; }
  }, 'Invalid IANA time zone'),
}).refine((value) => value.NODE_ENV !== 'production' || value.CORS_ORIGIN.startsWith('https://'), 'Production requires an HTTPS CORS_ORIGIN');

export type Env = z.infer<typeof envSchema>;

/** Throws one readable error listing every invalid variable, so the process fails fast at boot. */
export function parseEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const corsOrigin = source.CORS_ORIGIN ?? (source.RENDER === 'true' ? source.RENDER_EXTERNAL_URL : undefined);
  const result = envSchema.safeParse({ ...source, CORS_ORIGIN: corsOrigin });
  // Never include rejected input: DATABASE_URL can contain a password.
  if (!result.success) throw new Error(`Invalid environment: ${result.error.issues.map((issue) => `${issue.path.join('.') || 'configuration'}: ${issue.message}`).join('; ')}`);
  return result.data;
}
