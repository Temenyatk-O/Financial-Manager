const path = require('path');
const dotenv = require('dotenv');
const { z } = require('zod');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const PLACEHOLDER_JWT_SECRET = 'replace_with_at_least_32_char_random_secret';
const DEV_FALLBACK_JWT_SECRET = 'dev-only-financial-manager-jwt-secret-key';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    DB_HOST: z.string().trim().min(1).default('localhost'),
    DB_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
    DB_USER: z.string().trim().min(1).default('root'),
    DB_PASSWORD: z.string().default(''),
    DB_NAME: z
      .string()
      .trim()
      .min(1)
      .regex(/^[a-zA-Z0-9_]+$/, 'DB_NAME must be alphanumeric/underscore only')
      .default('financial_manager'),
    JWT_SECRET: z.string().optional(),
    JWT_EXPIRES_IN: z.string().trim().min(1).default('1h'),
    CORS_ORIGIN: z
      .string()
      .trim()
      .min(1)
      .default('http://localhost:5173')
      .refine((val) => !val.split(',').map((s) => s.trim()).includes('*'), {
        message: 'CORS_ORIGIN must not contain wildcard *',
      }),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production') {
      if (!data.JWT_SECRET || data.JWT_SECRET.length < 32) {
        ctx.addIssue({
          code: 'custom',
          path: ['JWT_SECRET'],
          message: 'JWT_SECRET must be at least 32 characters in production',
        });
      } else if (data.JWT_SECRET === PLACEHOLDER_JWT_SECRET) {
        ctx.addIssue({
          code: 'custom',
          path: ['JWT_SECRET'],
          message: 'JWT_SECRET must not use the .env.example placeholder in production',
        });
      }
    } else if (data.JWT_SECRET !== undefined && data.JWT_SECRET.length > 0 && data.JWT_SECRET.length < 16) {
      ctx.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: 'JWT_SECRET must be at least 16 characters when provided',
      });
    }
  });

function validateEnv(rawEnv = process.env) {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const data = { ...parsed.data };
  if (!data.JWT_SECRET) {
    if (data.NODE_ENV === 'development') {
      console.warn('[env] JWT_SECRET not set; using development fallback secret.');
    }
    data.JWT_SECRET = DEV_FALLBACK_JWT_SECRET;
  }

  const origins = data.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  data.CORS_ORIGINS = origins.length === 1 ? origins[0] : origins;

  return Object.freeze(data);
}

const env = validateEnv();

module.exports = { env, validateEnv };
