# AI Quota Migration Rollback

Do not run against production without isolated rehearsal, owner approval, and a backup. Rollback removes only objects created by `20261212_ai_quota.sql`; it does not touch financial tables, `auth.users`, or authentication flow.

```sql
revoke all on function public.consume_ai_quota() from public, anon, authenticated;
drop function if exists public.consume_ai_quota();

drop policy if exists "AI quota owner read" on public.ai_quota_daily;

drop table if exists public.ai_quota_user_rpm;
drop table if exists public.ai_quota_global_rpm;
drop table if exists public.ai_quota_daily;
drop table if exists public.ai_quota_global_daily;
```

Run only after stopping callers. Existing AI requests and financial data remain unchanged. Confirm object names against the migration before execution.
