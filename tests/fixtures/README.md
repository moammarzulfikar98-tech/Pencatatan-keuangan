# Synthetic QA fixtures

`dashboardSynthetic.ts` is test-only data. It is not imported by `src/`, Vite entrypoints, or production bundle.

Dataset invariant:
- BCA opening balance: `Rp 0`
- Income: `Rp 6.500.000`
- Expense: `Rp 750.000`
- Account balance/net worth/net cashflow: `Rp 5.750.000`

Use this fixture for isolated sidebar/dashboard screenshot harnesses. Never use it as a production fallback or Supabase seed.
