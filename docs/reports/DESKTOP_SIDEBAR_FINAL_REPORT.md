# Arta V2 — Desktop Sidebar Navigation Redesign

**Status:** RELEASED WITH RESIDUAL RISK  
**Production readiness:** **RELEASED** — synthetic UI QA verified; real-authenticated QA remains pending and explicitly accepted by Project Owner as residual risk.  
**Date:** 2026-12-10  
**Release:** v2.6.0; commit/push/deployment authorized by Project Owner.

## Executive Summary
Desktop sidebar implementation exists locally and preserves the existing mobile navigation branch. Automated checks pass. Authenticated headed-browser visual and functional QA remains blocked because no secure isolated QA session is available. Existing sidebar screenshots were invalid: they captured `ERR_CONNECTION_REFUSED`.

## Implementation
- `src/components/layout/AppShell.tsx`
  - Desktop breakpoint: `1024px`.
  - Expanded sidebar: `248px`.
  - Collapsed sidebar: `72px`.
  - Collapse persistence: `localStorage` key `arta_sidebar_collapsed`.
  - Groups: Utama, Perencanaan, Laporan, Akun.
  - Active state: `aria-current="page"`.
  - Collapsed accessible labels/tooltips.
  - Minimal desktop page-title top bar.
  - Mobile header, bottom dock, menu sheet remain under `lg:hidden`.
- `src/pages/DashboardPage.tsx`, `src/index.css`
  - Content-width container layout for chart split.
  - Long hero amounts use responsive sizing and wrapping; no ellipsis.
  - Chart axis uses `formatCompactRupiah()`; dashboard-only duplicate CTA is hidden on desktop while mobile CTA remains.
- `tests/fixtures/dashboardSynthetic.ts`: isolated synthetic dataset plus derived net worth, cashflow, chart, activity, and summary exports. Not imported by `src/`.
- Documentation updated: `DESIGN_SYSTEM.md`, `DESKTOP_SIDEBAR_ACCEPTANCE.md`, `AUTONOMOUS_WORKFLOW.md`, `TASK_BOARD.md`, `HANDOFF.md`, `BUG_REPORT.md`.

## Automated Verification
| Check | Result |
|---|---|
| `npm run build` | PASS, exit 0 |
| `npx vitest run` | PASS, 31/31 tests, 7 files |
| `git diff --check` | PASS; only line-ending warnings |
| Credential/PII scan in `src/` | Clean, as reported by QA |
| Preview server health | HTTP 200 on `127.0.0.1:4198` |

## Synthetic UI Evidence
- Valid local synthetic captures: `docs/qa_sidebar_synthetic/dashboard-light-validated.png`, `docs/qa_sidebar_synthetic/dashboard-dark-validated.png`.
- Synthetic assertions: dashboard shows `Rp 5.750.000`, two transactions, consistent chart/activity, no fetch-error toast; sidebar `248px`; overflow `false`.
- Synthetic evidence is isolated UI QA only. It does not replace real-auth QA.

## Browser QA
| Area | Result |
|---|---|
| AuthPage headed smoke | PASS: `overflowX=false`, console errors `0` |
| Authenticated sidebar | NOT VERIFIED |
| 1920 × 1080 | NOT VERIFIED |
| 1440 × 900 | NOT VERIFIED |
| 1280 × 800 | NOT VERIFIED |
| 1024 × 768 | NOT VERIFIED |
| 1023 × 768 | NOT VERIFIED |
| 768 × 1024 | NOT VERIFIED |
| 430 × 932 | NOT VERIFIED |
| 390 × 844 | NOT VERIFIED |
| 375 × 812 | NOT VERIFIED |
| 320 × 640 | NOT VERIFIED |
| Light/Dark visual QA | NOT VERIFIED |
| Expanded/collapsed interaction | NOT VERIFIED |
| Navigation to 10 pages | NOT VERIFIED |
| LocalStorage persistence | NOT VERIFIED in authenticated UI |
| Keyboard/focus behavior | NOT VERIFIED |
| Quick-entry modal | NOT VERIFIED in authenticated UI |
| 320/375 long nominal | NOT VERIFIED against rendered authenticated data |
| 1024 → 1023 → 1024 transition | NOT VERIFIED |

## Open Blocker
`BLOCKER-P14-01`: no valid isolated authenticated QA session/email-verification path is available to the managed headed browser. No password was guessed, requested in chat, typed manually, or bypassed. Production auth/RLS was not weakened. `docs/qa_sidebar/` invalid connection-error screenshots were removed.

`AGENTS.md` update: **FAILED / PROTECTED FILE**. The protected-file verifier rejected the write; no workaround or alternate write path was attempted.

## Security and Data Safety
- No database schema or RLS changes.
- No production data mutation.
- No production deployment.
- No credentials, tokens, PII, or private financial screenshots added.
- Existing owner data untouched.

## Release Decision
**Released v2.6.0 with residual risk.** Synthetic UI QA and automated verification passed. Real-authenticated QA remains pending and was explicitly accepted by the Project Owner as a release limitation. No production database, RLS, authentication, or financial business logic changes were made.
