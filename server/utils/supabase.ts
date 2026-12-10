import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'
import { createError } from 'h3'
import { getServerEnv } from './env'

/**
 * Creates a server-only Supabase client authenticated with the secret/service-role key.
 * Session persistence is disabled because every Nitro handler is stateless.
 */
export function createSupabaseServerClient(event: H3Event): SupabaseClient {
  const { supabaseUrl, supabaseSecretKey } = getServerEnv(event)

  if (!supabaseUrl || !supabaseSecretKey) {
    console.error(
      '[supabase] Missing SUPABASE_URL or SUPABASE_SECRET_KEY in server environment.',
    )
    throw createError({
      statusCode: 503,
      statusMessage: 'Database configuration missing',
      message:
        'Server ma’lumotlar bazasi hali sozlanmagan. Iltimos, birozdan so‘ng urinib ko‘ring.',
    })
  }

  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}
