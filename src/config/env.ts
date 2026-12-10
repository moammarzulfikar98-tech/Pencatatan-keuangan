export const supabaseConfig = {
  url: import.meta.env.VITE_SUPABASE_URL?.trim() ?? '',
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '',
};

export const hasSupabaseConfig = Boolean(
  supabaseConfig.url &&
  supabaseConfig.anonKey &&
  !supabaseConfig.url.includes('your_supabase_project_url') &&
  !supabaseConfig.anonKey.includes('your_supabase_publishable_key'),
);
