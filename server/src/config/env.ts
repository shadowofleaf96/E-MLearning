import { z } from 'zod';

if (!process.env.POSTGRESQL_DATABASE_URL && process.env.DATABASE_URL) {
  process.env.POSTGRESQL_DATABASE_URL = process.env.DATABASE_URL;
}

const vercelHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const defaultFrontendUrl = vercelHost
  ? `https://${vercelHost}`
  : 'http://localhost:3000';

const envSchema = z.object({
  // Server
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().default(5000),

  // Database
  POSTGRESQL_DATABASE_URL: z.string().optional().default(''),

  // JWT
  SECRET_ACCESS_TOKEN: z.string().optional().default(''),
  SECRET_REFRESH_TOKEN: z.string().optional().default(''),

  // Frontend / Backend
  FRONTEND_URL: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
    z.string().url().default(defaultFrontendUrl)
  ),
  BACKEND_URL: z
    .string()
    .optional()
    .default(vercelHost ? `https://${vercelHost}` : ''),

  // Email (optional in development)
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_FROM: z.string().optional(),

  // Google OAuth
  GOOGLE_CLIENT_ID: z.string().optional().default(''),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(''),

  // Redis (for BullMQ job queues)
  REDIS_URL: z.string().optional().default(''),

  // reCAPTCHA
  RECAPTCHA_SECRET_KEY: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error(
      '❌ Invalid environment variables:',
      parsed.error.flatten().fieldErrors
    );
    throw new Error('Invalid environment variables');
  }

  if (!parsed.data.POSTGRESQL_DATABASE_URL) {
    console.error(
      '⚠️ POSTGRESQL_DATABASE_URL (or DATABASE_URL) is not set; database queries will fail.'
    );
  }
  if (parsed.data.SECRET_ACCESS_TOKEN.length < 32) {
    console.warn(
      '⚠️ SECRET_ACCESS_TOKEN is missing or shorter than 32 characters.'
    );
  }
  if (parsed.data.SECRET_REFRESH_TOKEN.length < 32) {
    console.warn(
      '⚠️ SECRET_REFRESH_TOKEN is missing or shorter than 32 characters.'
    );
  }

  return parsed.data;
}

export const env = validateEnv();
