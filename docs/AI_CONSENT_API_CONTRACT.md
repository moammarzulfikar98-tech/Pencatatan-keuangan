# Arta AI consent contract

## Table
`public.ai_user_preferences` stores one row per authenticated account. Migration: `20261213000000_ai_user_preferences.sql`.

| Column | Type | Meaning |
|---|---|---|
| `user_id` | UUID, primary key, FK `auth.users(id)` | Account owner |
| `financial_context_consent` | boolean, default false | Current persisted permission |
| `consent_version` | text, nullable | Disclosure version accepted |
| `consent_granted_at` | timestamptz, nullable | Latest grant time |
| `consent_revoked_at` | timestamptz, nullable | Latest revoke time |
| `updated_at` | timestamptz | Last preference update |

RLS is enabled. Authenticated users can select/insert/update only rows where `auth.uid() = user_id`; anonymous access is revoked. Missing row means consent false. Do not use service-role credentials for these operations.

## Client operations
Use the existing Supabase client session (user JWT); never accept a caller-provided user ID as authority.

- **Read**: `SELECT financial_context_consent FROM ai_user_preferences WHERE user_id = auth.uid()`; missing row → false. `src/services/aiConsent.ts:readAIConsent(userId)` implements this via RLS.
- **Grant**: authenticated `UPSERT` own row with `financial_context_consent=true`, `consent_version='1'`, `consent_granted_at=now()`, `consent_revoked_at=null`, `updated_at=now()`. Require explicit user action.
- **Revoke**: authenticated `UPSERT` own row with `financial_context_consent=false`, `consent_granted_at=null`, `consent_revoked_at=now()`, `updated_at=now()`. Clear active financial chat/draft and invalidate outstanding requests in UI.
- **Effective permission**: stored consent is true AND this request's Privacy Mode is false. Privacy Mode is temporary and does not mutate the stored preference.

RLS/permission errors are unavailable, not consent granted. Fail closed.

## `/api/chat`
`POST /api/chat`, requires `Authorization: Bearer <Supabase user access token>`.

Relevant request fields: `messages`, `period` (`YYYY-MM`), `privacyMode` (boolean). Client `consent` and `contextMode` fields are not authoritative. The server verifies the bearer through Supabase Auth, infers financial intent, reads `ai_user_preferences` with the same user JWT/RLS, and only then calls the financial context builder. General intent skips both preference and financial-table queries. Privacy Mode skips both reads and sends no finance context.

- `200`: assistant response.
- `400`: malformed request or invalid/missing financial period.
- `401`: invalid session.
- `403`: financial intent but stored consent false/missing.
- `502`: financial context query/build failed; no provider call.
- `503`: consent status unavailable; no financial query/provider call.
- `429`: quota exhausted.

Financial reads remain user-scoped through the caller JWT and existing RLS. `SUPABASE_SERVICE_ROLE_KEY` is reserved for `consume_ai_quota` only. No financial writes/tools are exposed.
