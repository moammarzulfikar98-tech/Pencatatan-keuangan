import { createClient } from '@supabase/supabase-js';
import { hasSupabaseConfig, supabaseConfig } from '@/config/env';

export { hasSupabaseConfig };

// App renders the setup screen before any Supabase operation when config is absent.
// Keep the client shape stable for repository typing; this fallback is never used by the app.
export const supabase = createClient(
  hasSupabaseConfig ? supabaseConfig.url : 'http://127.0.0.1:54321',
  hasSupabaseConfig ? supabaseConfig.anonKey : 'missing-local-configuration',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);
