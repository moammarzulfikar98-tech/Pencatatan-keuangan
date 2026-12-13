import { supabase } from './supabase';

export type AIConsentState = 'loading' | 'granted' | 'not_granted' | 'unavailable';
const listeners = new Set<(userId: string, granted: boolean) => void>();

/** Reads consent with the authenticated user's RLS-scoped session. */
export async function readAIConsent(userId: string): Promise<boolean> {
  const { data, error } = await supabase.from('ai_user_preferences')
    .select('financial_context_consent').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data?.financial_context_consent === true;
}

/** Grants or revokes consent using only the user's authenticated RLS session. */
export async function writeAIConsent(userId: string, granted: boolean): Promise<void> {
  const now = new Date().toISOString();
  const { error } = await supabase.from('ai_user_preferences').upsert({
    user_id: userId,
    financial_context_consent: granted,
    consent_version: '1',
    consent_granted_at: granted ? now : null,
    consent_revoked_at: granted ? null : now,
    updated_at: now,
  }, { onConflict: 'user_id' });
  if (error) throw error;
  listeners.forEach((listener) => listener(userId, granted));
}

export function subscribeAIConsent(listener: (userId: string, granted: boolean) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
