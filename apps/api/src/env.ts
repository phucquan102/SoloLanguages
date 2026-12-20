import { z } from 'zod';
import { isIP } from 'node:net';

const envSchema = z.object({
  OPENAI_API_KEY: z.string().trim().min(1).optional(),
  GEMINI_API_KEY: z.string().trim().min(1).optional(),
  TOPIK_WRITING_PROVIDER: z.enum(['openai', 'gemini']).optional(),
  TOPIK_WRITING_MODEL: z.string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/u).optional(),
  TOPIK_WRITING_DAILY_LIMIT: z.coerce.number().int().min(1).max(1000).default(30),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  PORT: z.coerce.number().int().min(1).max(65535).default(8787),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().default('127.0.0.1'),
  ADMIN_ACCOUNT_IDS: z.string().default('').transform((value) =>
    [...new Set(value.split(',').map((id) => id.trim().toLowerCase()).filter(Boolean))],
  ).refine((ids) => ids.every((id) => z.uuid().safeParse(id).success), 'Use comma-separated account UUIDs'),
  WEB_ROOT: z.string().trim().min(1).optional(),
  TRUSTED_PROXY_IPS: z.string().default('').transform((value) => value.split(',').map((ip) => ip.trim()).filter(Boolean))
    .refine((ips) => ips.every((ip) => isIP(ip) !== 0), 'Trusted proxies must be explicit IP addresses'),
  CORS_ORIGIN: z.url().default('http://127.0.0.1:5173').refine((value) => {
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol) && url.origin === value;
    } catch { return false; }
  }, 'CORS_ORIGIN must be an HTTP(S) origin without a trailing slash, credentials or path'),
  GOOGLE_CLIENT_ID: z.string().trim().min(1).optional(),
  GOOGLE_CLIENT_SECRET: z.string().trim().min(1).optional(),
  GOOGLE_REDIRECT_URI: z.url().refine((value) => {
    try {
      const url = new URL(value);
      const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
      return (url.protocol === 'https:' || (url.protocol === 'http:' && loopback))
        && !url.username && !url.password && !url.search && !url.hash
        && ['/v1/auth/google/callback', '/api/v1/auth/google/callback'].includes(url.pathname);
    } catch { return false; }
  }, 'Use an HTTPS Google callback URL, or HTTP on loopback for development').optional(),
  STUDY_TIME_ZONE: z.string().default('Asia/Ho_Chi_Minh').refine((value) => {
    try { new Intl.DateTimeFormat('en', { timeZone: value }); return true; } catch { return false; }
  }, 'Invalid IANA time zone'),
}).superRefine((value, ctx) => {
  const enabled = value.GOOGLE_CLIENT_ID || value.GOOGLE_CLIENT_SECRET || value.GOOGLE_REDIRECT_URI;
  if (enabled && !(value.GOOGLE_CLIENT_ID && value.GOOGLE_CLIENT_SECRET && value.GOOGLE_REDIRECT_URI)) {
    ctx.addIssue({ code: 'custom', path: ['GOOGLE_CLIENT_ID'], message: 'Set all three Google OAuth variables together' });
  }
  if (value.NODE_ENV === 'production' && value.GOOGLE_REDIRECT_URI && !value.GOOGLE_REDIRECT_URI.startsWith('https://')) {
    ctx.addIssue({ code: 'custom', path: ['GOOGLE_REDIRECT_URI'], message: 'Production requires an HTTPS Google callback' });
  }
}).refine((value) => value.NODE_ENV !== 'production' || value.CORS_ORIGIN.startsWith('https://'), 'Production requires an HTTPS CORS_ORIGIN');

export type Env = z.infer<typeof envSchema>;

/** Throws one readable error listing every invalid variable, so the process fails fast at boot. */
export function parseEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const corsOrigin = source.CORS_ORIGIN ?? (source.RENDER === 'true' ? source.RENDER_EXTERNAL_URL : undefined);
  const result = envSchema.safeParse({
    ...source, CORS_ORIGIN: corsOrigin,
    OPENAI_API_KEY: source.OPENAI_API_KEY?.trim() || undefined,
    GEMINI_API_KEY: source.GEMINI_API_KEY?.trim() || undefined,
    TOPIK_WRITING_PROVIDER: source.TOPIK_WRITING_PROVIDER?.trim() || undefined,
    TOPIK_WRITING_MODEL: source.TOPIK_WRITING_MODEL?.trim() || undefined,
    GOOGLE_CLIENT_ID: source.GOOGLE_CLIENT_ID?.trim() || undefined,
    GOOGLE_CLIENT_SECRET: source.GOOGLE_CLIENT_SECRET?.trim() || undefined,
    GOOGLE_REDIRECT_URI: source.GOOGLE_REDIRECT_URI?.trim() || undefined,
  });
  // Never include rejected input: DATABASE_URL can contain a password.
  if (!result.success) throw new Error(`Invalid environment: ${result.error.issues.map((issue) => `${issue.path.join('.') || 'configuration'}: ${issue.message}`).join('; ')}`);
  return result.data;
}
