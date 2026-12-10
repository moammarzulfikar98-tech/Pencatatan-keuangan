import type { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';

const missingConfig = 'Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env.local.';

export interface AuthResult {
  user: User | null;
  session: Session | null;
  error: string | null;
}

export const authService = {
  async signIn(email: string, password: string): Promise<AuthResult> {
    if (!supabase) return { user: null, session: null, error: missingConfig };
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    return {
      user: data.user ?? null,
      session: data.session ?? null,
      error: error ? error.message : null,
    };
  },

  async signUp(email: string, password: string): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    return {
      user: data.user ?? null,
      session: data.session ?? null,
      error: error ? error.message : null,
    };
  },

  async signOut(): Promise<{ error: string | null }> {
    const { error } = await supabase.auth.signOut();
    return { error: error ? error.message : null };
  },

  async getSession(): Promise<Session | null> {
    const { data } = await supabase.auth.getSession();
    return data.session ?? null;
  },

  async getCurrentUser(): Promise<User | null> {
    const { data } = await supabase.auth.getUser();
    return data.user ?? null;
  },

  onAuthStateChange(callback: (session: Session | null) => void) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });
    return data.subscription;
  },
};
