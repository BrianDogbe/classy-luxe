import { createBrowserClient } from '@supabase/ssr';

/**
 * Browser Supabase client (anon key, cookie session shared with the server). Client components only.
 * Links from emails are read by the page itself, so the client doesn't also try to.
 */
export function createBrowserSupabase() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { detectSessionInUrl: false }
  });
}
