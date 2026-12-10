# Arta v2.6.1 Audit Bug Registry

Audit baseline: `478ef15bf939c5e60abf1e10e6b4c28046e2a260`

| ID | Module | Severity | Status | Summary |
|---|---|---:|---|---|
| AUD-ARCH-001 | Monthly Archive | HIGH | FIXED | Archive counted internal transfers and savings-goal movements as consumer income/expense. |

## AUD-ARCH-001

- **Reproduction:** Provide November transactions containing ordinary income `10,000,000`, ordinary expenses `1,800,000`, Transfer income/expense `500,000`, and `Setor Goal:` / `Cairkan Goal:` movements. Open Archive.
- **Expected:** Archive income `10,000,000`; expense `1,800,000`. Internal ledger moves remain in mutation count and detail history, but do not affect consumer cashflow totals.
- **Actual before fix:** Archive added every income/expense by type. Transfer and goal movements inflated totals.
- **Evidence:** `src/pages/ArchivePage.tsx` aggregated directly by `tx.type`; `src/services/ledgerEngine.ts` already defined `isInternalLedgerMove()` for Dashboard cashflow.
- **Root cause:** Archive duplicated aggregation logic instead of using the shared ledger classification.
- **Fix:** Added `summarizeArchiveTransactions()` to `src/services/ledgerEngine.ts`; Archive now uses it.
- **Regression test:** `src/services/ledgerEngine.test.ts`, `excludes internal transfers and goal movements from archive totals`.
- **Retest:** PASS — targeted Vitest: 9 tests passed.
- **Risk:** Detail modal intentionally still displays all recorded mutations, including internal moves. Count remains a mutation count, not consumer cashflow count.

## Audit disposition

No other confirmed production defect was changed in this batch. Items lacking safe authenticated evidence are recorded as NOT VERIFIED in `docs/audits/FULL_SYSTEM_AUDIT_V2_6_1.md`, not treated as defects.
