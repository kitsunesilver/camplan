import { createClient } from '@supabase/supabase-js'

// VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY point the app at a Supabase project you own
// and win over the NEXT_PUBLIC_* values that v0's Supabase integration injects.
const ownSupabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseUrl = ownSupabaseUrl || import.meta.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  ''
// v0's redirect proxy is only allowlisted on the v0-managed project, so with your own project
// confirmation links go straight back to the app origin (allowlist that origin in the project).
const emailRedirectUrl =
  import.meta.env.VITE_SUPABASE_REDIRECT_URL ||
  (ownSupabaseUrl ? '' : import.meta.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL) ||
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
  if (emailRedirectUrl) return emailRedirectUrl
  if (typeof window !== 'undefined') return `${window.location.origin}/`
  return undefined
}
