# AI Quota API Contract

Proposed server-side response from `consume_ai_quota()` (one row). The API must call the RPC with the authenticated user's bearer token and no arguments.

```ts
type QuotaResult = {
  allowed: boolean;
  reason: 'allowed' | 'user_daily_limit' | 'global_daily_limit' | 'user_rpm_limit' | 'global_rpm_limit';
  user_daily_remaining: number;
  global_daily_remaining: number;
  retry_after_seconds: number | null;
};
```

HTTP mapping:

- `allowed: true`: continue to the AI provider; return normal chat response.
- `user_daily_limit` or `global_daily_limit`: HTTP `429`, sanitized message, optional `Retry-After` when known.
- RPM reasons: HTTP `429`, set `Retry-After` to `retry_after_seconds`.
- RPC error, malformed result, timeout, or missing storage: HTTP `503`; do not call the provider. Never fall back to an in-memory or client-controlled quota.

The client cannot supply user ID, date, limits, counter values, or reset time.
