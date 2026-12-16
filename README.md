<p align="center">
  <img src="public/arta-monogram.svg" alt="Arta monogram" width="72" height="72" />
</p>

<h1 align="center">Arta</h1>

<p align="center"><strong>Personal Wealth &amp; Cash Flow</strong></p>

<p align="center">
  <em>A privacy-conscious personal finance workspace with an integrated AI financial assistant.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Latest-v2.9.0-142D50?style=flat-square" alt="Latest v2.9.0" />
  <img src="https://img.shields.io/badge/Android-20905-2859A5?style=flat-square" alt="Android build 20905" />
  <img src="https://img.shields.io/badge/Tests-61%2F61%20PASS-648C78?style=flat-square" alt="Tests 61/61 PASS" />
  <img src="https://img.shields.io/badge/Build-Vite%208%20PASS-141414?style=flat-square" alt="Build PASS" />
  <img src="https://img.shields.io/badge/React-19-292524?style=flat-square" alt="React 19" />
  <img src="https://img.shields.io/badge/Supabase-RLS%20enabled-648C78?style=flat-square" alt="Supabase RLS enabled" />
</p>

<p align="center">
  <a href="https://www.arta-keuangan.my.id/">Official website</a> ·
  <a href="https://github.com/moammarzulfikar98-tech/Pencatatan-keuangan">Repository</a> ·
  <a href="docs/CHANGELOG.md">Changelog</a>
</p>

---

## 1. Official Branding

Arta's approved identity uses the monochrome circular **A** monogram:

- Master asset: [`public/arta-monogram.svg`](public/arta-monogram.svg)
- Circle: `#111111`
- Monogram: `#FFFFFF`
- Outside area: transparent
- Derived assets: `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, `icon-192.png`, and `icon-512.png`

The same master identity is used by the browser metadata, web manifest, README, and application shell.

## 2. Project Title and Tagline

# Arta — Personal Wealth & Cash Flow

Arta helps users track accounts, transactions, budgets, goals, bills, and financial trends in one responsive workspace. Its integrated Arta AI can provide bounded financial summaries after explicit account consent.

## 3. Technology and Version Badges

- **Application:** v2.9.0
- **Android:** Capacitor native shell, application ID `id.my.artakeuangan.app`, accepted build `20905`
- **Historical Android:** v2.8.0, accepted build `20808`
- **Frontend:** React 19 + TypeScript
- **Build:** Vite 8
- **Database:** Supabase PostgreSQL, Auth, and Row-Level Security
- **Testing:** Vitest 5; accepted source regression `61/61` tests pass
- **Hosting:** Vercel
- **Canonical website:** `https://www.arta-keuangan.my.id/`

## 4. Latest Releases and Availability

**Latest stable functional release:** Arta v2.9.0 — Royal Navy Edition.

- **Web:** [Open Arta](https://www.arta-keuangan.my.id/)
- **Android v2.9.0:** [Download `Arta-v2.9.0-Android.apk`](https://github.com/moammarzulfikar98-tech/Pencatatan-keuangan/releases/download/v2.9.0/Arta-v2.9.0-Android.apk)
- **Android v2.8.0:** [Download `Arta-v2.8.0-Android.apk`](https://github.com/moammarzulfikar98-tech/Pencatatan-keuangan/releases/download/v2.8.0/Arta-v2.8.0-Android.apk)

The Android artifacts are debug-signed APKs for direct installation and testing. They are not production-signed and are not Google Play-ready. Android build `20905` received Project Owner device acceptance. Build `20808` remains available as the historical Android Edition.

### v2.9.0 checksum

```text
SHA-256: 09a2a3c388bd2eb43f43f32a4f9577a8b20fae7bf1ab6cdf444b3a6c03fed8f3
```

## 5. Official Website

**Canonical public URL:** [https://www.arta-keuangan.my.id/](https://www.arta-keuangan.my.id/)

The legacy Vercel alias `https://pencatatan-keuangan-phi.vercel.app/` may remain available for deployment infrastructure, rollback, or backward compatibility. It is not Arta's canonical public URL.

## 5. About Arta

Arta is a personal finance application for users who manage multiple bank accounts, wallets, savings, investments, deposits, and liabilities. The product combines a disciplined ledger model with a Luxury Minimalist editorial interface:

- **Instrument Serif** for editorial display typography.
- **Plus Jakarta Sans** for interface text and tabular numbers.
- Monochrome surfaces with semantic income, expense, warning, and success colors.
- Responsive desktop sidebar and mobile navigation.
- Light Mode, Dark Mode, and Balance Privacy Mode.

Arta's financial calculations remain deterministic. AI explains bounded summaries; it never becomes the source of truth and cannot mutate financial records.

## 6. What's New in v2.7.0

- Integrated **Arta AI — Asisten Keuangan Pribadi**.
- Unified chat interface without manual General/Financial mode switching.
- Persistent per-account financial-context consent.
- Automatic, user-scoped financial context from the existing ledger engine.
- Privacy Mode suppression and consent revocation.
- Natural Indonesian responses with Rupiah formatting guidance.
- Safe rich Markdown rendering for headings, lists, blockquotes, inline code, and tables.
- Retry deduplication, auto-scroll, quota feedback, and mobile-safe chat layout.
- Official canonical domain and approved monochrome Arta favicon family.

Production integration has been exercised through authenticated conversations. Remaining release evidence is tracked in [`docs/ARTA_AI_ACCEPTANCE.md`](docs/ARTA_AI_ACCEPTANCE.md); this README does not replace that evidence.

## 7. Key Features

- **Financial dashboard:** net worth, balances, cash flow, recent activity, and Arta Insight.
- **Income and expense tracking:** searchable, filterable transaction ledger with validation and duplicate-submit protection.
- **Account management:** dynamic bank, cash, wallet, savings, investment, deposit, liability, and custom accounts.
- **Internal transfers:** account-to-account movements excluded from consumer income and expense totals.
- **Financial goals:** deposits, withdrawals, progress tracking, and balance-safe workflows.
- **Transaction history:** date grouping, search, filtering, sorting, and archive support.
- **Monthly archive:** historical cash-flow summaries with internal-movement classification.
- **Budgets:** category limits with Safe, Warning, and Over Budget states.
- **Bills and reminders:** upcoming and recurring payment tracking.
- **Financial analytics:** category distribution and six-month cash-flow visualizations.
- **WhatsApp integration:** existing project integration retained; provider configuration is environment-specific.
- **Responsive navigation:** desktop sidebar, dedicated Android Menu page, Android bottom navigation, and safe-area support.
- **Android Royal Navy edition:** redesigned mobile dashboard, transactions, accounts, analytics, goals, budgets, bills, gifts, archive, settings, authentication, and Menu surfaces.
- **Custom mobile pickers:** transaction categories, budget categories, account types, and searchable institution suggestions with free-form institution input.
- **Light/Dark Mode:** shared design tokens and accessible contrast states.

## 8. Arta AI — Financial Assistant

Arta AI is one assistant, not two manually selected modes. It answers general questions without financial database queries. After explicit consent is stored for the authenticated account, financial questions can retrieve a bounded summary from Arta automatically.

### Consent and privacy

- Consent defaults to **false**.
- Consent is stored per authenticated account through `ai_user_preferences`.
- Consent can be granted or revoked from Settings.
- Privacy Mode temporarily suppresses financial reads and provider payloads without deleting stored consent.
- Revocation clears active financial chat state and prevents later financial retrieval.
- Arta sends relevant deterministic aggregates, not unrestricted tables, credentials, account numbers, or raw financial history.
- Service-role access is reserved for internal quota reservation; financial reads remain user-scoped through the authenticated user's JWT and RLS.

### Financial scope

The assistant may explain balances, assets, liabilities, net worth, income, expenses, cash flow, spending categories, budgets, savings goals, upcoming reminders, and period comparisons when those records are available and consent is effective. It must distinguish facts, analysis, and suggestions, and must not infer that a zero savings rate means zero balance, that a goal is a bill, or that a cash-flow deficit proves debt.

See [`docs/AI_CONSENT_API_CONTRACT.md`](docs/AI_CONSENT_API_CONTRACT.md) and [`docs/ARTA_AI_ACCEPTANCE.md`](docs/ARTA_AI_ACCEPTANCE.md) for contracts and acceptance gates.

## 9. Application Screenshots

> Screenshots use synthetic demonstration data. They contain no personal financial records, credentials, or production-authenticated captures.

### Dashboard and navigation

| Dashboard | Collapsed sidebar | Mobile navigation |
|---|---|---|
| ![Dashboard](docs/screenshots/dashboard-light.png) | ![Collapsed sidebar](docs/screenshots/dashboard-sidebar-collapsed.png) | ![Mobile navigation](docs/screenshots/mobile-navigation.png) |

### Transactions and accounts

| Transactions | Accounts | Mobile accounts |
|---|---|---|
| ![Transactions](docs/screenshots/transactions.png) | ![Accounts](docs/screenshots/accounts.png) | ![Mobile accounts](docs/screenshots/mobile-accounts.png) |

### Planning and analytics

| Budgets | Goals | Cash flow |
|---|---|---|
| ![Budgets](docs/screenshots/budgets.png) | ![Goals](docs/screenshots/goals.png) | ![Cash flow](docs/screenshots/analytics-cashflow.png) |

### Settings and privacy

| Settings | Archive | Expense distribution |
|---|---|---|
| ![Settings](docs/screenshots/settings.png) | ![Archive](docs/screenshots/archive.png) | ![Expense distribution](docs/screenshots/analytics-donut.png) |

## 10. Technology Stack

| Layer | Technology |
|---|---|
| UI | React 19, TypeScript |
| Build | Vite 8, Rollup/Rolldown pipeline |
| Styling | Tailwind CSS, PostCSS, `clsx`, `tailwind-merge` |
| Icons and charts | Lucide React, Recharts 3 |
| Validation | Zod 4 |
| Backend and database | Supabase JS v2, PostgreSQL, Supabase Auth, RLS |
| AI provider | GroqCloud through a server-side Vercel function |
| Testing | Vitest 5 |
| Hosting | Vercel with `vercel.json` SPA routing |

## 11. System Architecture

```mermaid
flowchart LR
    U[User browser] --> FE[React 19 frontend]
    FE --> AUTH[Supabase Auth session]
    FE --> APP[Repositories and UI services]
    APP --> LEDGER[Deterministic ledger engine]
    AUTH --> SB[Supabase REST/Auth API]
    APP --> SB
    SB --> DB[(PostgreSQL financial tables)]
    DB --> RLS[auth.uid user isolation]
    FE --> CHAT[POST /api/chat]
    CHAT --> VERIFY[Verify bearer and persisted consent]
    VERIFY --> CTX[User-scoped financial context]
    CTX --> QUOTA[Server-only durable quota RPC]
    QUOTA --> GROQ[GroqCloud server request]
```

Financial context is prepared before quota reservation and the provider request. Financial data reads use the caller's authenticated session and existing RLS. The server-only credential is not exposed to the browser.

## 12. Installation Guide

### Prerequisites

- Node.js 20+ LTS
- npm
- A Supabase project with the required existing schema and migrations

### Local setup

```bash
git clone https://github.com/moammarzulfikar98-tech/Pencatatan-keuangan.git
cd Pencatatan-keuangan
npm install
cp .env.example .env.local
# Edit .env.local with the public Supabase URL and anon/publishable key
npm run dev
```

Windows users may use `START_ARTA.bat`, which checks Node.js/npm, detects environment files, validates required public variables, and selects an available port.

Run verification locally:

```bash
npm test
npm run build
npx tsc --noEmit
```

Never commit `.env`, `.env.local`, credentials, or a Supabase service-role key.

## 13. Environment Configuration

### Browser-safe variables

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_publishable_or_anon_key
```

### Server-only production variables

```text
GROQ_API_KEY       # server-side only
AI_MODEL           # server-side only
SUPABASE_SERVICE_ROLE_KEY  # server-side quota RPC only
```

Do not prefix server-only secrets with `VITE_`. Do not place them in frontend source, browser storage, screenshots, logs, or Git history.

## 14. Database Setup

Arta uses the existing Supabase PostgreSQL project and its user-scoped financial tables, including `accounts`, `transactions`, `budgets`, `goals`, `gift_tracker`, and `payment_reminders`.

Incremental migrations include:

- `20261128_create_accounts_table.sql` — dynamic accounts and owner RLS.
- `20261202_security_rls_remediation.sql` — removal of legacy permissive financial policies.
- `20261212000000_ai_quota.sql` — durable AI request/token quota.
- `20261212000001_ai_quota_server_boundary.sql` — server-only quota RPC boundary.
- `20261213000000_ai_user_preferences.sql` — per-account AI consent preference.

Do not rerun applied migrations or alter existing financial tables/RLS casually. Review migration history, preflight collisions, test in isolation, and verify RLS/grants before applying changes.

## 15. Security & Privacy

- Supabase authentication protects application routes and API requests.
- RLS isolates records by verified `auth.uid()`.
- AI financial access is read-only.
- Financial context requires persisted consent and is suppressed by Privacy Mode.
- Internal transfers and savings-goal movements are excluded from consumer cash-flow calculations according to the ledger engine.
- Quota reservation is durable, atomic, server-derived, and fail-closed.
- Groq credentials and quota service credentials remain server-side.
- Provider payloads are bounded and minimized.
- AI output never becomes the financial source of truth.
- Missing data is distinguished from query failure; the assistant must not invent amounts.

## 16. Project Structure

```text
arta-finance-rebuild/
├── api/                    # Vercel server functions and financial context
├── public/                 # Arta favicon, app icons, and manifest
├── src/
│   ├── components/         # App shell, chat, UI, and modals
│   ├── hooks/              # Auth, Arta data, theme, and toast hooks
│   ├── lib/                # Shared utilities and deterministic helpers
│   ├── pages/              # Auth, dashboard, ledger, planning, analytics, settings
│   ├── services/           # Supabase repositories, consent, AI, and ledger engine
│   └── types/              # Database types and Zod schemas
├── supabase/migrations/    # Reviewed incremental database migrations
├── docs/                   # Architecture, acceptance, audits, changelog, handover
├── index.html              # Canonical metadata and favicon links
├── package.json
├── vercel.json
└── vite.config.ts
```

## 17. Version History

Versions are listed newest first. Detailed changes are in [`docs/CHANGELOG.md`](docs/CHANGELOG.md).

- **v2.9.0 — Royal Navy Edition:** complete Android visual redesign, dedicated Menu page, custom mobile pickers, searchable institution suggestions, single-layer bottom navigation, Light/Dark Mode, and accepted build `20905`.
- **v2.8.0 — Android Edition:** Capacitor Android shell, native launcher, Android navigation, mobile transaction workflows, and accepted build `20808`.
- **v2.7.0 — Unified Financial Intelligence:** integrated Arta AI, persistent consent, automatic bounded financial context, privacy controls, rich Markdown, official domain, favicon branding, and responsive chat improvements.
- **v2.6.2 — Archive Cashflow Integrity:** excludes internal transfers and savings-goal movements from consumer cash-flow totals.
- **v2.6.1 — Local Installation Hotfix:** improves Windows ZIP startup, environment validation, and missing-configuration guidance.
- **v2.6.0 — Responsive Desktop Sidebar:** introduces grouped desktop navigation, collapse persistence, safer amount wrapping, and responsive layout improvements.

## 18. Roadmap

- Multi-currency conversion and FX display.
- Recurring transaction scheduling templates.
- Full-schema bootstrap workflow for fresh Supabase projects.
- Progressive Web App offline caching and install experience.
- Continued financial-context acceptance coverage using isolated synthetic fixtures.
- Continued maintenance of the accepted Android editions. Android development and installation details are documented in [`docs/ANDROID_SETUP.md`](docs/ANDROID_SETUP.md).

## 19. Developer Information

- **Repository:** [moammarzulfikar98-tech/Pencatatan-keuangan](https://github.com/moammarzulfikar98-tech/Pencatatan-keuangan)
- **Owner:** `moammarzulfikar98-tech`
- **Website:** [www.arta-keuangan.my.id](https://www.arta-keuangan.my.id/)
- **Hosting:** Vercel
- **Development model:** AI-assisted multi-agent workflow under project-owner supervision.
- **License:** No public `LICENSE` file is currently included; rights remain with the repository owner.

For security issues, do not post credentials, tokens, private financial records, or secrets in GitHub issues or documentation.
