create table if not exists public.ai_user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  financial_context_consent boolean not null default false,
  consent_version text,
  consent_granted_at timestamptz,
  consent_revoked_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint ai_user_preferences_consent_timestamps check (
    (financial_context_consent and consent_granted_at is not null and consent_revoked_at is null)
    or (not financial_context_consent and consent_granted_at is null and consent_revoked_at is null)
    or (not financial_context_consent and consent_revoked_at is not null)
  )
);

alter table public.ai_user_preferences enable row level security;

create policy "Users read own AI preferences"
  on public.ai_user_preferences for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users create own AI preferences"
  on public.ai_user_preferences for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update own AI preferences"
  on public.ai_user_preferences for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update on public.ai_user_preferences to authenticated;
revoke all on public.ai_user_preferences from anon;
