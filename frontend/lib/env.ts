import { z } from 'zod'

// Derive an app-environment signal compatible with Vercel
// - Local dev → "development"
// - Vercel Preview (any non-production branch/PR) → "preview"
// - Vercel Production (main or production branch) → "production"
const inferredAppEnv =
  process.env.NEXT_PUBLIC_APP_ENV ||
  process.env.VERCEL_ENV ||
  process.env.NODE_ENV ||
  'development'

const EnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z
    .string()
    .url('NEXT_PUBLIC_API_URL must be a valid URL'),
  // One of development | preview | production | staging (optional convenience)
  NEXT_PUBLIC_APP_ENV: z
    .enum(['development', 'preview', 'production', 'staging'])
    .default('development'),
})

const raw = {
  NEXT_PUBLIC_API_URL:
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  NEXT_PUBLIC_APP_ENV: inferredAppEnv as unknown as
    | 'development'
    | 'preview'
    | 'production'
    | 'staging',
}

export const env = EnvSchema.parse(raw)

export const isProd = env.NEXT_PUBLIC_APP_ENV === 'production'
export const isPreview = env.NEXT_PUBLIC_APP_ENV === 'preview'
export const isStaging = env.NEXT_PUBLIC_APP_ENV === 'staging'
export const isDev = env.NEXT_PUBLIC_APP_ENV === 'development'

