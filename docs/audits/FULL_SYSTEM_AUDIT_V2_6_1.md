# Arta v2.6.1 — Full System Audit

**Baseline:** `478ef15bf939c5e60abf1e10e6b4c28046e2a260`
**Audit mode:** source inspection, isolated automated regression, production-safe checks.
**Evidence rule:** PASS means fresh command or direct source evidence. Unavailable authenticated paths remain NOT VERIFIED.

## Executive summary

One confirmed financial reporting defect was found and fixed. Monthly Archive incorrectly included internal transfers and savings-goal deposits/withdrawals in income and expense totals. The fix centralizes Archive aggregation on the existing `isInternalLedgerMove()` classification and adds a regression test.

No database migration, RLS change, authentication-flow change, production data mutation, or design-system redesign was performed.

## Scope

Inspected source and test surfaces covering App routing, Supabase configuration, data loading, ledger calculations, Archive, account persistence, theme/sidebar persistence, and credential-sensitive strings. The requested documentation set was treated as context; source and fresh command output took precedence.

## Functional matrix

| Area | Result | Evidence / limitation |
|---|---|---|
| Ledger unit calculations | PASS | Existing ledger tests plus new Archive regression; 9 targeted tests passed. |
| Archive internal-move classification | PASS | Fixed and retested. |
| Build / TypeScript | PASS | `npm run build`, `tsc` and Vite completed successfully. |
| Dashboard, transactions, accounts, budgets, goals, reminders, gifts, analytics, settings | NOT VERIFIED | No safe authenticated QA session available in this audit turn. Existing unit/source evidence does not prove end-to-end behavior. |
| Real production authentication | NOT VERIFIED | No credentials guessed or bypass attempted. |
| Responsive visual regression | NOT VERIFIED | Requires fresh browser evidence after this code change; no claim made from prior screenshots. |
| Local ZIP startup / Windows batch execution | NOT VERIFIED | Requires fresh archive extraction and runtime-specific browser/Windows evidence. |

## Financial reconciliation

### Scenario

Synthetic November ledger: ordinary income `10,000,000`; ordinary expense `1,800,000`; internal transfer pair `500,000`; goal deposit `900,000`; goal withdrawal `150,000`.

### Expected and observed after fix

- Archive income: `10,000,000`.
- Archive expense: `1,800,000`.
- Internal mutations remain represented in count/detail history.
- Dashboard cashflow already used the same internal-move classification.
- Targeted test result: **PASS, 9 tests passed**.

Account balances still include ledger movements because they affect the source account balance. This distinction is intentional: balance accounting and consumer cashflow reporting are different views.

## Confirmed defect

See `docs/audits/AUDIT_BUG_REGISTRY.md` for reproduction, root cause, fix, regression test, and retest.

- `AUD-ARCH-001` — HIGH — FIXED.

## Security audit

- Supabase browser config uses URL plus anon/publishable key only in `src/config/env.ts`.
- Placeholder values are rejected by `hasSupabaseConfig`.
- `service_role` is referenced only as a safety warning in setup UI; no credential value was found in inspected source.
- No destructive production security testing, RLS weakening, database reset, or user-data access was performed.
- Cross-user isolation, real session expiry, RLS enforcement, and authenticated export authorization remain **NOT VERIFIED** without isolated QA accounts.

## Responsive / accessibility / usability

Prior validated synthetic screenshots are retained as historical evidence. This audit does not relabel them as fresh post-fix evidence. Fresh authenticated browser checks for all requested viewports, keyboard navigation, modal behavior, focus handling, theme persistence, and overflow are **NOT VERIFIED** in this turn.

## Local installation

Source-level setup handling exists through `START_ARTA.bat`, `.env.example`, `SetupRequired`, and placeholder rejection. Fresh ZIP extraction, missing-env browser rendering, invalid URL behavior, occupied-port behavior, offline startup, and Windows batch execution are **NOT VERIFIED** here.

## Performance

Fresh production build completed. Output included a non-blocking warning for a minified JavaScript chunk above 500 kB:

- JS: `1,082.98 kB` minified; `297.20 kB` gzip.
- Classification: INFO / technical debt, not a measured user-facing failure.
- No speculative dependency or architecture change made.

## Regression results

- `npx vitest run src/services/ledgerEngine.test.ts`: **PASS**, 1 file, 9 tests.
- `npm run build`: **PASS**, TypeScript and Vite build completed.
- `git diff --check`: **PASS**, only LF/CRLF warnings.

A full-suite rerun and release decision require the coordinator's final consolidated pass after all agent evidence is merged. This report does not claim zero bugs.

## Remaining technical debt

- Bundle code-splitting opportunity; no measured regression established.
- Authenticated end-to-end coverage remains incomplete.
- Fresh responsive and local-install browser evidence is still required for a complete audit.

## Production readiness

**Conditional / NOT READY for a zero-unknown audit claim.** The confirmed Archive defect is fixed and targeted evidence is green. Real-authenticated production QA and several end-to-end modules remain unverified. No release or deployment was performed by this audit turn.
