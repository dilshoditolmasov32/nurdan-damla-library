import type { H3Event } from 'h3'

export interface ServerEnvConfig {
  supabaseUrl: string
  supabaseSecretKey: string
  resendApiKey: string
  resendFromEmail: string
  adminEmail: string
  adminApiSecret: string
  pickupLocationFull: string
}

interface ProcessEnvCarrier {
  process?: {
    env?: Record<string, string | undefined>
  }
}

function readProcessEnv(key: string): string {
  const env = (globalThis as unknown as ProcessEnvCarrier).process?.env
  return (env?.[key] ?? '').trim()
}

/**
 * Reads server-only secrets safely from Nuxt runtimeConfig with runtime process.env fallback.
 * Supports both exact env names (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `ADMIN_EMAIL`)
 * and Nuxt-prefixed equivalents (`NUXT_*`). Never exposed to the browser bundle.
 */
export function getServerEnv(event: H3Event): ServerEnvConfig {
  const config = useRuntimeConfig(event)

  const pickupName = String(config.public.pickupLocationName || 'Dream Park').trim()
  const pickupAddress = String(config.public.pickupAddress || '').trim()
  const pickupLocationFull = pickupAddress
    ? `${pickupName} — ${pickupAddress}`
    : pickupName

  return {
    supabaseUrl: String(config.supabaseUrl || readProcessEnv('SUPABASE_URL')).trim(),
    supabaseSecretKey: String(
      config.supabaseSecretKey || readProcessEnv('SUPABASE_SECRET_KEY'),
    ).trim(),
    resendApiKey: String(config.resendApiKey || readProcessEnv('RESEND_API_KEY')).trim(),
    resendFromEmail: String(
      config.resendFromEmail ||
        readProcessEnv('RESEND_FROM_EMAIL') ||
        'Nurdan Damla <onboarding@resend.dev>',
    ).trim(),
    adminEmail: String(config.adminEmail || readProcessEnv('ADMIN_EMAIL')).trim(),
    adminApiSecret: String(
      config.adminApiSecret || readProcessEnv('ADMIN_API_SECRET'),
    ).trim(),
    pickupLocationFull,
  }
}
