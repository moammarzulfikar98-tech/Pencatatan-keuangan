<p align="center">
  <img src="public/arta-monogram.svg" alt="Arta monogram" width="72" height="72" />
</p>

<p align="center">
  <img src="docs/screenshots/banner.svg" alt="Arta — Personal Wealth & Cash Flow" width="100%" />
</p>

<p align="center">
  <strong>Personal Wealth &amp; Cash Flow</strong> — A Luxury Minimalist personal finance web application with responsive desktop sidebar navigation, dynamic accounts, real-time savings progress previews, interactive analytics, and Supabase cloud synchronization.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-v2.6.2-141414?style=flat-square" alt="Version v2.6.2" />
  <img src="https://img.shields.io/badge/Tests-32%2F32%20PASS-648C78?style=flat-square" alt="Tests 32/32 PASS" />
  <img src="https://img.shields.io/badge/Build-Vite%208%20PASS-141414?style=flat-square" alt="Build PASS" />
  <img src="https://img.shields.io/badge/React-19-292524?style=flat-square" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7-292524?style=flat-square" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20RLS-648C78?style=flat-square" alt="Supabase RLS" />
  <a href="https://www.arta-keuangan.my.id/"><img src="https://img.shields.io/badge/Live%20Demo-Arta-141414?style=flat-square" alt="Live Demo" /></a>
</p>

---

## Table of Contents

- [About the Project](#about-the-project)
- [Key Features](#key-features)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Security](#security)
- [Testing](#testing)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Author & Credits](#author--credits)
- [License](#license)

---

## About the Project

**Arta** is a personal finance management web application built from the ground up with a **Luxury Minimalist** monochrome editorial aesthetic (`Instrument Serif` + `Plus Jakarta Sans` with tabular numerals). Designed to feel like a modern private-wealth product rather than a generic admin template, Arta centralizes multi-account balance tracking, cash-flow analytics, budgeting, savings goals, bill reminders, and gift planning in one responsive workspace backed by Supabase.

---

## Key Features

- **Personal Finance Dashboard:** Split Luxury Hero displaying Net Worth (`Assets - Liabilities`), monthly cash-flow summary, contextual Arta Insight, quick-entry chips, and recent activity.
- **Income & Expense Tracking:** Full CRUD transaction ledger grouped by date with search, account/type filtering, sorting, and duplicate-submit protection.
- **Custom Bank Accounts & Digital Wallets:** User-specific dynamic accounts (Bank, Cash, E-Wallet, Savings, Investment, Deposit, Credit Card/Liability, or custom types) with custom icons, color accents, balance adjustments, and safe archive/restore.
- **Internal Account Transfers:** Atomic account-to-account transfers that update both balances while excluding internal transfers from income/expense totals.
- **Monthly Budget Management:** Category-based monthly limits with real-time spending calculation and `Safe`, `Warning (≥80%)`, and `Over Budget (≥100%)` indicators.
- **Savings Goals:** Target tracking with contribution and withdrawal workflows linked to source/destination accounts without double counting.
- **Real-Time Savings Progress Preview:** Instant, client-side segmented progress bar (`existing + delta + remaining`) inside Deposit and Withdrawal modals with automatic thousand-separator formatting, percentage-point delta, `"Target tercapai!"` state, and balance validation.
- **Bills & Payment Reminders:** Recurring and installment bill tracking with due-date status and integrated payment recording.
- **Gift Planner:** Event-based gift budgeting with day countdowns and purchase status tracking.
- **Financial Analytics:** Interactive Recharts visualizations with `privacyMode` support.
- **Expense Category Distribution:** Donut chart with a deterministic 8-color muted palette supporting custom categories, center total expense readout, proportional slice spacing, and interactive tooltips.
- **Six-Month Cash Flow Visualization:** Smooth Dual-Line Spline Area Chart (`#648C78` income, `#CB8580` expense) with transparent gradient fills, zero-based Y-axis, and complete 6-month calendar continuity.
- **Cloud Persistence & Cross-Device Synchronization:** Powered by Supabase PostgreSQL with transparent `accountPersistenceMode` status and `local_fallback` resilience when offline/unmigrated.
- **Authentication & Row-Level Security:** Email/password authentication with protected routes and strict `auth.uid() = user_id` database isolation.
- **Light & Dark Mode:** Intentional monochrome surfaces (`#FAFAF9` / `#FFFFFF` in Light Mode; `#101010` / `#181818` in Dark Mode).
- **Balance Privacy Mode:** One-tap masking (`Rp ••••••`) across dashboards, charts, account cards, and savings progress previews.
- **Desktop Sidebar Navigation:** Persistent grouped navigation at `1024px+`, expanded `248px` or collapsed `72px`, with accessible active states, keyboard focus, tooltips, and `localStorage` preference persistence.
- **Responsive Dashboard:** Content-aware split layout, safe large-amount wrapping, localized compact Rupiah chart-axis labels, and one desktop transaction CTA.
- **Mobile Experience:** Existing mobile header, floating bottom dock, menu sheet, and safe-area spacing remain intentionally preserved.

---

## What's New in v2.6.1

- Local installation hotfix for downloaded ZIP workflows.
- `START_ARTA.bat` validates Node.js, npm, `.env.local`/`.env` priority, and placeholder configuration.
- Missing Supabase configuration renders a guided `SetupRequired` screen instead of a blank page.
- `README.md` includes Windows ZIP installation and local environment setup instructions.

## Arta AI — Unified Financial Assistant (development)

Arta AI provides a single conversational interface for general questions and, after explicit per-account consent, relevant deterministic financial summaries from Arta. Privacy Mode temporarily suppresses financial retrieval; revoking consent clears active financial conversation state. Financial data reads remain user-scoped and read-only. GroqCloud receives only the bounded summary needed for the request, not unrestricted database access.

Consent persistence, production migration, financial-context integration, and production verification remain subject to the status recorded in `docs/ARTA_AI_ACCEPTANCE.md` and `docs/AI_CONSENT_API_CONTRACT.md`. Automated or synthetic checks do not prove production readiness.

## What's New in v2.6.2

- Monthly Archive excludes internal transfers and savings-goal movements from consumer cashflow totals.
- Added regression coverage for Archive aggregation.

## What's New in v2.6.0

- Responsive desktop sidebar navigation replaces the former desktop floating dock.
- Persistent `248px` / `72px` sidebar collapse preference.
- Grouped navigation for core, planning, reporting, and account actions.
- Dashboard split layout now follows available content width rather than viewport assumptions.
- Financial amounts wrap safely; chart axes use localized compact Rupiah notation.
- Desktop transaction actions are consolidated without removing mobile quick entry.

## Desktop Experience

At `1024px` and above, Arta uses a persistent sidebar:

- **Expanded:** `248px`; **collapsed:** `72px`.
- Groups: Utama, Perencanaan, Laporan, and Akun.
- Active navigation uses `aria-current="page"`; collapse control exposes `aria-expanded`.
- Collapsed items retain accessible labels and native tooltips.
- Collapse preference persists in `localStorage`.
- Light and Dark Mode share the same layout and semantic color system.

| Expanded — Light | Expanded — Dark |
|---|---|
| ![Expanded desktop sidebar light](docs/screenshots/dashboard-light.png) | ![Expanded desktop sidebar dark](docs/screenshots/dashboard-dark.png) |

| Collapsed — Light | Collapsed — Dark |
|---|---|
| ![Collapsed desktop sidebar light](docs/screenshots/dashboard-sidebar-collapsed.png) | ![Collapsed desktop sidebar dark](docs/screenshots/dashboard-sidebar-collapsed-dark.png) |

## Mobile Experience

Below `1024px`, the existing mobile interaction model remains intact:

- Mobile-first header and menu sheet.
- Floating bottom navigation dock.
- Safe-area support for gesture-navigation devices.
- Responsive financial typography and no horizontal overflow.

| Dashboard — Light | Dashboard — Dark | Menu Sheet |
|---|---|---|
| ![Mobile dashboard light](docs/screenshots/mobile-dashboard.png) | ![Mobile dashboard dark](docs/screenshots/mobile-dashboard-dark.png) | ![Mobile navigation menu](docs/screenshots/mobile-navigation.png) |

## Application Gallery

> All screenshots use synthetic demonstration data. No personal financial records, credentials, or production-authenticated captures are included.

### Dashboard & Navigation

| Dashboard | Collapsed Sidebar | Mobile Transactions |
|---|---|---|
| ![Dashboard](docs/screenshots/dashboard-light.png) | ![Collapsed sidebar](docs/screenshots/dashboard-sidebar-collapsed.png) | ![Mobile transactions](docs/screenshots/mobile-transactions.png) |

### Transactions & Accounts

| Transactions | Accounts | Mobile Accounts |
|---|---|---|
| ![Transactions ledger](docs/screenshots/transactions.png) | ![Accounts and wallets](docs/screenshots/accounts.png) | ![Mobile accounts](docs/screenshots/mobile-accounts.png) |

### Budgeting & Savings

| Budgets | Goals | Savings Progress |
|---|---|---|
| ![Budget management](docs/screenshots/budgets.png) | ![Savings goals](docs/screenshots/goals.png) | ![Savings progress preview](docs/screenshots/savings-progress-preview.png) |

### Bills & Gift Planning

| Bills & Reminders | Gift Planner |
|---|---|
| ![Payment reminders](docs/screenshots/reminders.png) | ![Gift planner](docs/screenshots/gifts.png) |

### Financial Analytics

| Cash Flow | Expense Distribution |
|---|---|
| ![Six-month cash flow](docs/screenshots/analytics-cashflow.png) | ![Expense category donut](docs/screenshots/analytics-donut.png) |

### Settings & Privacy

| Settings | Archive |
|---|---|
| ![Settings](docs/screenshots/settings.png) | ![Monthly archive](docs/screenshots/archive.png) |

---

## Technology Stack

Verified against `package.json`:

| Layer | Technology |
|---|---|
| **UI Framework** | React 19 (`react`, `react-dom`) |
| **Language** | TypeScript (`~7.0.2`, strict mode) |
| **Build Tool** | Vite 8 (`vite`, `@vitejs/plugin-react`) |
| **Styling** | Tailwind CSS 3 (`tailwindcss`, `autoprefixer`, `postcss`, `clsx`, `tailwind-merge`) |
| **Icons & Charts** | Lucide React (`lucide-react`), Recharts 3 (`recharts`) |
| **Validation** | Zod 4 (`zod`) |
| **Backend & Database** | Supabase (`@supabase/supabase-js` v2, PostgreSQL, Supabase Auth, RLS) |
| **Testing** | Vitest 5 (`vitest`) |
| **Hosting** | Vercel (Static SPA + `vercel.json` rewrites) |

---

## System Architecture

```mermaid
flowchart LR
    U["User (Desktop / Mobile Browser)"] --> FE["React 19 + TypeScript Frontend<br/>(AppShell, Pages, Modals, Privacy Mode)"]
    FE --> AUTH["Auth Layer<br/>(authService.ts &amp; Protected Routes)"]
    FE --> SVC["Application Services<br/>(Repositories &amp; Zod Validation)"]
    SVC --> LEDGER["Financial Ledger Engine<br/>(Net Worth, Balances, Charts, Savings Progress)"]
    AUTH --> SB["Supabase API<br/>(@supabase/supabase-js)"]
    SVC --> SB
    SB --> DB[("PostgreSQL Database<br/>accounts, transactions, budgets,<br/>goals, gift_tracker, payment_reminders")]
    DB --> RLS["Row-Level Security (RLS)<br/>auth.uid() = user_id &amp; RPC"]
```

---

## Project Structure

```text
arta-finance-rebuild/
├── .github/workflows/       # CI pipeline (build & automated tests)
├── docs/
│   ├── ARCHITECTURE.md      # System architecture & data flow
│   ├── DESIGN_SYSTEM.md     # Alternative C Luxury Minimalist tokens & specs
│   ├── reports/             # Public project, QA & acceptance reports
│   ├── audits/              # Audit, security & quality evidence
│   ├── database/            # Schema, migration & rollback references
│   ├── internal/            # Agent workflow, handover & operational history
│   └── screenshots/         # Curated portfolio visuals
├── src/
│   ├── components/
│   │   ├── layout/          # AppShell (persistent desktop sidebar + mobile dock)
│   │   ├── modals/          # AccountFormModal, BalanceAdjustmentModal, QuickTransactionModal
│   │   └── ui/              # Modal, SelectField, AccountBadge, EmptyState, MoneyText
│   ├── hooks/               # useArtaData, useAuth, useTheme, useToast
│   ├── lib/                 # utils, savingsProgress, chartSeries & unit tests
│   ├── pages/               # Auth, Dashboard, Transactions, Accounts, Budgets, Goals,
│   │                        # Reminders, Gifts, Analytics, Archive, Settings
│   ├── services/            # Supabase client, repositories, ledgerEngine & tests
│   ├── types/               # Database types & Zod schemas + tests
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── supabase/migrations/     # Incremental SQL migrations (accounts & RLS remediation)
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (LTS recommended) and **npm**
- A **Supabase** project (URL + anon/publishable key)

### Installation & Local Development

#### Option A — GitHub Download ZIP (Windows)

1. Open the repository on GitHub, select **Code → Download ZIP**, then extract the ZIP.
2. Install Node.js LTS (20+), then double-click `START_ARTA.bat`.
3. If configuration is missing, the launcher detects `.env.local` or `.env`, explains the setup, and can create `.env.local` from `.env.example`.
4. Open `.env.local` and replace both placeholders with your Supabase project URL and publishable/anon key. Run `START_ARTA.bat` again.
5. Never add `.env` or `.env.local` to Git. Never use a `service_role` key in the browser.

The app also renders a setup screen instead of a blank page when Supabase configuration is absent.

#### Option B — Terminal

```bash
# 1. Clone the repository
git clone https://github.com/moammarzulfikar98-tech/Pencatatan-keuangan.git
cd Pencatatan-keuangan

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase URL and publishable/anon key

# 4. Start the development server
npm run dev

# 5. Run automated tests
npm test

# 6. Build for production
npm run build
```

> On Windows, `START_ARTA.bat` performs Node/npm checks, detects `.env.local`/`.env`, validates the required variable names, and selects an available port.

---

## Environment Variables

Create `.env.local` from `.env.example` (never commit `.env` or `.env.local`):

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

---

## Database Setup

Arta integrates with Supabase PostgreSQL across six user-facing tables (`accounts`, `transactions`, `budgets`, `goals`, `gift_tracker`, `payment_reminders`).

### Migration Transparency Note

The `supabase/migrations/` directory contains the incremental migrations introduced during the V2 rebuild:

1. `20261128_create_accounts_table.sql` — Creates `public.accounts`, owner-only RLS policies, `UNIQUE(user_id, name)`, and the atomic `public.rename_user_account(UUID, TEXT)` (`SECURITY INVOKER`) RPC.
2. `20261202_security_rls_remediation.sql` — Removes legacy permissive `{public}`/`{anon}` policies on `public.transactions` and `public.budgets`, enforcing `((select auth.uid()) = user_id)` for `authenticated` users.

> **Important Limitation:** The five baseline V1 tables (`transactions`, `budgets`, `goals`, `gift_tracker`, `payment_reminders`) were provisioned prior to this repository. Setting up a brand-new empty Supabase project requires creating those baseline tables first (schema reference is documented in `docs/database/DATABASE_SCHEMA.md`) before applying the two incremental migrations above.

---

## Security

- **Row-Level Security (RLS):** Enabled across all application tables; anonymous (`anon`) queries return `0` rows and authenticated users can only access rows matching `auth.uid() = user_id`.
- **Input Validation:** Client-side form payloads are validated via Zod schemas (`src/types/schemas.ts`) rejecting `NaN`, non-positive amounts, and self-transfers.
- **No Frontend Secrets:** Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are exposed to the client bundle; `service_role` keys are never included.
- **Balance Privacy Mode:** Users can mask all monetary figures (`Rp ••••••`) across the dashboard, charts, and modals.
- **Supabase Free Plan Limitations:** Leaked Password Protection (HaveIBeenPwned) and automated Daily Backups / Point-in-Time Recovery (PITR) require a Supabase Pro Plan or higher and are not enabled on the current Free tier.

---

## Testing

Automated unit and integration tests are powered by **Vitest** (`npx vitest run`):

- **Current Status:** **32 / 32 tests PASS** across **7 test files**:
  - Existing ledger, repository, schema, chart-series, savings-progress, and RLS contract tests.
  - `tests/fixtures/dashboardSynthetic.test.ts` — Reconciled synthetic accounts, transactions, dashboard summary, chart, and activity fixtures.
- **Synthetic visual QA:** Completed on browser-rendered source UI across desktop/mobile Light and Dark Mode; screenshots are synthetic-only.
- **Real-auth QA:** Pending. Synthetic UI QA does not substitute for authenticated production regression testing.
- **Production safety:** No database, authentication, RLS, or financial ledger changes in v2.6.0.

---

## Deployment

Arta is deployed on **Vercel** as a Vite single-page application (`vercel.json` handles SPA client-side route rewrites):

- **Canonical Production URL:** [https://www.arta-keuangan.my.id/](https://www.arta-keuangan.my.id/)
- **Vercel infrastructure alias:** `https://pencatatan-keuangan-phi.vercel.app/` (retained for deployment and rollback)
- Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Environment Variables (`Preview` and `Production`) before deploying.

---

## Roadmap

Planned future enhancements (not yet implemented):

- Multi-currency conversion and FX rate display.
- Recurring transaction auto-scheduling templates.
- Full-schema bootstrap SQL migration script for single-command fresh Supabase provisioning.
- Progressive Web App (PWA) offline caching and install prompt.

---

## Author & Credits

- **Repository Owner:** `moammarzulfikar98-tech`
- **Development Approach:** Built using an AI-assisted multi-agent workflow (architecture, UI/UX design system, frontend implementation, backend/RLS hardening, and automated verification) under owner supervision and approval.

---

## License

This repository does **not** currently include a public open-source `LICENSE` file (all rights reserved by the owner; `package.json` carries npm's default `ISC` metadata).
