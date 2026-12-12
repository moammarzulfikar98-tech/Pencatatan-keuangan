# Arta AI Security Remediation Gate

Status: IN PROGRESS. Production DB untouched.

## Mandatory gates

- [x] Migration reviewed; additive quota objects only; no existing table/auth schema changes.
- [ ] Isolated SQL execution available and successful. NOT VERIFIED: local PostgreSQL/Supabase unavailable.
- [x] RLS denies direct quota reads/writes except intended owner read path; global/RPM objects have no client policies.
- [x] RPC derives `auth.uid()`, database date/time, and trusted limits.
- [ ] Concurrent quota consumption tested atomically. NOT VERIFIED: local PostgreSQL/Supabase unavailable.
- [ ] API fails closed when quota RPC/storage unavailable.
- [ ] API rejects `context`, `user_id`, arbitrary system messages, client quota/day/limit.
- [ ] API derives financial aggregates server-side with explicit column allowlists.
- [ ] Internal transfers and goal movements excluded from consumptive cashflow.
- [ ] No raw descriptions, PII, credentials, tokens, or account identifiers sent to Groq.
- [ ] Frontend sends only bounded messages + consent/mode/period.
- [ ] Real authenticated/RLS/Groq production verification separately evidenced.

## Non-goals

- No changes to `accounts`, `transactions`, `budgets`, `goals`, `payment_reminders`, `gift_tracker`, `bot_users`, or `auth.users`.
- No service-role key.
- No financial mutation tools.
- No in-memory-only limiter accepted as release protection.
