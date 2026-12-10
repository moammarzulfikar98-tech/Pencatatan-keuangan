# AUTONOMOUS MULTI-AGENT WORKFLOW — ARTA V2 (`arta-finance-rebuild`)

Project-level working instructions for all agents (`@feature-analyst`, `@web-designer`, `@front-dev`, `@back-dev`) continuing work on **Arta V2** in `C:\Users\ammar\.gemini\antigravity\scratch\arta-finance-rebuild`.

## 1. Project Identity & Baseline
- **Supabase Project:** `tcmngkjrgkmtvdnyydqc`
- **Existing Production URL:** `https://pencatatan-keuangan-phi.vercel.app/`
- **Vercel Project:** `catatankeunganammar/pencatatan-keuangan` (`prj_cDUcSLSYk7UcxRhm4zGdBzwIbGCE`)
- **Design Direction:** Alternative C — Luxury Minimalist (`prototypes/alt-c-luxury-minimalist.html`)
- **Shared Source of Truth:** `docs/internal/TASK_BOARD.md`, `docs/internal/HANDOFF.md`, `docs/audits/VERCEL_PREVIEW_REPORT.md`

## 2. Autonomous Execution & Handoff Protocol
1. Do not stop after completing a single task or milestone; immediately hand off to the next responsible agent using the standard format (`HANDOFF TO`, `TASK COMPLETED`, `VERIFICATION`, `NEXT TASK`, `STATUS`).
2. Receiving agents must continue immediately without waiting for additional user prompts.
3. Keep `docs/internal/TASK_BOARD.md` and `docs/internal/HANDOFF.md` updated at each milestone.
4. Only ask the user when human action is strictly required (OAuth, paid upgrades, destructive risks outside scope, or unresolvable blockers).

## 3. Role Ownership
- **@feature-analyst:** Orchestrator, acceptance criteria, dependency/bug triage, final acceptance & consolidated report.
- **@web-designer:** UI/UX QA (Alternative C fidelity, desktop/tablet/mobile, Light/Dark, accessibility).
- **@front-dev:** Frontend bug fixes, feature/responsive QA, console/network zero-error checks, `npm run build` & `vitest`.
- **@back-dev:** Supabase integration, RLS & security, cloud persistence, Vercel env/preview/production deployment, rollback & post-deploy verification.

## 4. Permanent Restrictions
- Never delete user data, reset database, or weaken RLS policies.
- Never expose credentials, tokens, database passwords, or `service_role` keys.
- Never purchase paid upgrades or create new Vercel/Supabase projects without approval.
- Never delete V1 rollback deployments (`dpl_HRu7aWnggyQPBYrSc35mpFn5Y7XY`).
- Never modify global Hermes or 9Router configuration.
- Never use Desktop Computer Use or PyAutoGUI; use Chrome DevTools / headed browser automation.

## 5. Current Autonomous Mission — Phase 14 Sidebar
- Treat `docs/reports/DESKTOP_SIDEBAR_ACCEPTANCE.md` as the acceptance source of truth.
- `T14.4` requires an authenticated, isolated QA browser session before visual PASS; AuthPage-only smoke testing is insufficient.
- Do not type, request, or expose passwords in chat. Use an existing secure vault/session or report the blocker after completing all non-auth work.
- Do not commit, push, or deploy the sidebar until T14.4 and cross-agent review pass. Update `TASK_BOARD.md`, `HANDOFF.md`, and `docs/reports/DESKTOP_SIDEBAR_FINAL_REPORT.md` with evidence and limitations.
- Completion claims require fresh output from build, tests, `git diff --check`, `git status --short`, and headed browser evidence.
