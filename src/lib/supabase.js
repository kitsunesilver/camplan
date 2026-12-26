import { createClient } from '@supabase/supabase-js'

const supabaseUrl =
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || ''
const supabaseKey =
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''
const devRedirectUrl =
  import.meta.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
  import.meta.env.VITE_SUPABASE_REDIRECT_URL ||
  ''

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'implicit',
      },
    })
  : null

export function getEmailRedirectUrl() {
  if (devRedirectUrl) return devRedirectUrl
  if (typeof window !== 'undefined') return `${window.location.origin}/`
  return undefined
}
