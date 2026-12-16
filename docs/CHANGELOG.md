# CHANGELOG — ARTA V2 (arta-finance-rebuild)

## [v2.9.0] — Royal Navy Edition

### Added
- Complete Android Royal Navy visual redesign on `feat/android-royal-navy`.
- Dedicated Android Menu page with actual account profile data and grouped finance navigation.
- Custom transaction, budget, account-type, and searchable institution pickers.
- Single-layer Android bottom navigation with preserved safe-area clearance.
- Full Rupiah presentation, Light/Dark Mode, and preserved financial calculations.

### Verification
- Accepted Android build: `20905`.
- Project Owner device acceptance: approved.
- Source regression: `61/61` tests passed.
- Public APK SHA-256: `09a2a3c388bd2eb43f43f32a4f9577a8b20fae7bf1ab6cdf444b3a6c03fed8f3`.
- APK remains debug-signed; not production-signed or Google Play-ready.

---

## [v2.8.0] — Android Edition

### Added
- Capacitor Android native project, platform-aware navigation, launcher resources, and mobile workflows.
- Android application ID `id.my.artakeuangan.app`, accepted build `20808`.

### Verification
- Historical accepted APK: `Arta-v2.8.0-Android.apk`.
- APK remains debug-signed; not production-signed or Google Play-ready.

---

## [v2.7.0] — Unified Financial Intelligence

### Added
- Unified Arta AI assistant with persistent per-account consent and automatic bounded financial context.

---

## Historical — pre-consolidation Android Edition entry

The original Android Edition working entry follows below for historical implementation notes.

---


### Added
- Capacitor Android native project on branch `feat/android-edition`.
- Platform-aware Arta AI API URL: web remains same-origin; Android uses the official HTTPS backend.
- Android application ID `id.my.artakeuangan.app`, app label `Arta`, and version `2.8.0`.
- Bundled WebView assets with no `server.url` production dependency.
- Official monochrome Arta launcher icon resources and native splash resources.
- Debug APK build workflow and Android setup documentation.

### Verification
- Existing web suite: 54/54 tests passed.
- TypeScript and production web build passed.
- Capacitor Android project generation passed.
- Gradle debug APK build passed with JDK 21 and Android SDK Platform 36.
- Device installation, runtime, and responsive Android visual QA remain unverified because no device or emulator is connected.

### Limitations
- No signed release APK or AAB is generated without authorized signing configuration.
- Offline synchronization is not implemented; offline state must remain explicit.
- Android production release remains pending device acceptance.

---

## [v2.7.0] — Unified Financial Intelligence

### Added
- Unified Arta AI assistant with persistent per-account consent and automatic bounded financial context.
- Privacy-first financial summaries, read-only ledger analysis, and rich Markdown chat rendering.
- Official canonical URL: `https://www.arta-keuangan.my.id/`.
- Arta monogram favicon, web manifest, Open Graph metadata, and responsive chat polish.

### Release status
- GitHub release: `v2.7.0` published as a pre-release.
- Production domain routing and authenticated financial QA are documented separately; stable-release promotion requires fresh owner acceptance evidence.

---

## Unreleased — Unified Arta AI development

### Added / Changed
- Unified chat experience with explicit consent flow and account preference integration in the current working tree.
- Consent settings and service contract are documented in `docs/AI_CONSENT_API_CONTRACT.md`.
- Synthetic acceptance criteria cover consent isolation, privacy behavior, financial calculations, internal transfers, and context routing in `docs/ARTA_AI_ACCEPTANCE.md`.

### Verification status
- Targeted chat, API, and ledger suites: 29/29 passed in this checkout.
- Production consent migration, production persistence, and actual financial-context provider payload remain unverified; do not treat this development entry as a release.

---

## [v2.6.2] — 2026-12-10 (Archive Cashflow Integrity Fix)

### Fixed
- Monthly Archive now excludes internal transfers and savings-goal deposits/withdrawals from consumer income and expense totals via shared ledger classification.

### Quality Assurance
- Added regression coverage for Archive aggregation in `src/services/ledgerEngine.test.ts`.
- Full audit identified no database, RLS, authentication-flow, or schema changes.
- Authenticated production, fresh ZIP browser startup, and fresh responsive visual QA remain separately documented as NOT VERIFIED.

---

## [v2.6.1] — 2026-12-10 (Local Installation Hotfix)

### Fixed
- `START_ARTA.bat` now validates Node.js, npm, `.env.local`/`.env` priority, and placeholder Supabase configuration before starting Vite.
- Missing Supabase configuration now renders the guided `SetupRequired` screen instead of failing with a blank page.
- Downloaded ZIP installation instructions now document environment setup and safe browser-key boundaries.

### Quality Assurance
- Installation fix is present on `main` at commit `a07e1739a83447800e8af190bf922609b77566e5`.
- No database, RLS, authentication-flow, or financial-ledger changes.
- Real-authenticated QA remains a separate pending limitation.

---

## [v2.6.0] — 2026-12-10 (Responsive Desktop Sidebar Navigation)

### Added
- Responsive desktop sidebar at `1024px+`, with `248px` expanded and `72px` collapsed states.
- Grouped navigation, accessible active states/tooltips, and persistent collapse preference.
- Isolated synthetic dashboard fixtures and visual QA captures.

### Changed
- Dashboard layout now follows available content width.
- Large financial amounts wrap safely without ellipsis.
- Chart Y-axis uses localized compact Rupiah formatting.
- Desktop keeps one primary transaction CTA; mobile navigation and CTA remain preserved.

### Fixed
- Desktop navigation no longer relies on the floating pill dock.
- Long nominal values no longer force horizontal overflow.

### Quality Assurance
- `31/31` automated tests passed.
- Production build and `git diff --check` passed.
- Synthetic responsive Light/Dark QA completed.
- No database, authentication, RLS, or financial ledger changes.

### Known Limitations
- Real-authenticated production regression remains pending; synthetic QA is not a substitute.

---

## [v2.5.0] — 2026-12-04 (GitHub Portfolio Integration, CI & v2.5.0 Release)

### Added & Verified
- **GitHub Repository & Release (`T12.1`–`T12.8`):**
  - Public repository **`https://github.com/moammarzulfikar98-tech/Pencatatan-keuangan`** (branch `main`, terhubung ke Vercel `pencatatan-keuangan`), GitHub Release **`v2.5.0`**, deskripsi, homepage `https://pencatatan-keuangan-phi.vercel.app/`, dan 10 topics.
  - **`README.md`:** Dokumentasi bahasa Inggris profesional dengan SVG banner (`docs/screenshots/banner.svg`), 10 screenshot demonstrasi sintetis (`docs/screenshots/*.png`), Mermaid architecture diagram, database setup transparency note, security, testing, dan roadmap.
  - **Repository Hygiene & Security:** `.gitignore`, `.env.example` placeholder, sanitasi PII/credentials pada 11 file dokumentasi (`0` secret matches di `src/` & `docs/`).
  - **GitHub Actions CI (`.github/workflows/ci.yml`):** Terverifikasi **completed success** (`29/29` Vitest PASS & `npm run build` PASS).

---

## [v2.5.0] — 2026-12-03 (Analytics Charts & Real-Time Savings Progress Preview)

### Added & Improved
- **Donut Chart Distribusi Pengeluaran (`AnalyticsPage.tsx`):** Palet 8 muted colors deterministik per kategori (`getCategoryColor()`), center label Total Pengeluaran, legend + persentase + nominal, `paddingAngle={3}`, serta `privacyMode`.
- **Tren Arus Kas 6 Bulan (`AnalyticsPage.tsx`):** Mengganti `BarChart` menjadi Dual-Line Spline `AreaChart` (`#648C78` Pemasukan & `#CB8580` Pengeluaran dengan gradient area fill transparan), Y-axis mulai `0`, eksklusi transfer internal, dan 6 bulan berurutan.
- **Real-Time Savings Progress Preview (`GoalsPage.tsx`, `src/lib/savingsProgress.ts`):** Preview segmented progress bar 3 bagian secara lokal & real-time pada modal Setor dan Tarik, format ribuan otomatis, badge `"Target tercapai!"`, validasi saldo & input, serta 6 unit tests baru (**29/29 Vitest PASS**).
- **Production Deployment (`T11.6`):** Live di **`https://pencatatan-keuangan-phi.vercel.app/`** (`dpl_4J7xMAN4grZRN4Nx16Xmjz5qLchc`).

---

## [v2.4.0] — 2026-12-03 (Production Cutover to https://pencatatan-keuangan-phi.vercel.app/)

### Deployed & Verified
- **Production Deployment (`T10.3`):** `npx vercel deploy --prod --yes` (`dpl_DjEZ29GGUjLLpf3XakkB5Nft4LuS`) aktif di **`https://pencatatan-keuangan-phi.vercel.app/`** dengan Alternative C — Luxury Minimalist, `Cloud Sync (Supabase)`, dan `320px` mobile dock fix.
- **Rollback Target Preserved:** Deployment V1 `dpl_HRu7aWnggyQPBYrSc35mpFn5Y7XY` tetap utuh di Vercel.

---

## [v2.3.1] — 2026-12-02 (Critical RLS Security Remediation)

### Security
- **Remediation Migration (`T8.8` — `version: 20261202170007`):** Menghapus seluruh policy permisif `{public}`/`{anon}` warisan V1 pada `public.transactions` dan `public.budgets`, mempertahankan strict owner-only policy `((select auth.uid()) = user_id)` untuk `authenticated`.
- **Verification & Tests (`T8.9`–`T8.10`):** Menambahkan `src/services/rlsSecurity.test.ts` (**22/22 Vitest PASS**), memverifikasi live Anon/User-A/User-B isolation, memverifikasi kompatibilitas V1 & V2 di Chrome, dan merilis `docs/audits/SECURITY_REMEDIATION_REPORT.md`.

---

## [v2.3.0] — 2026-11-29 (Supabase Production Migration & Cloud Sync)

### Added & Migrated
- **Production Database Migration (`T7.3`):** Menjalankan `supabase/migrations/20261128_create_accounts_table.sql` (`version: 20261129112758`) di Supabase production (`tcmngkjrgkmtvdnyydqc`), membuat tabel `public.accounts` (UUID PK, RLS `auth.uid() = user_id`) dan RPC `public.rename_user_account(UUID, TEXT)`.
- **Dynamic Accounts Cloud Persistence (`T7.4`–`T7.5`):** Memperbarui `src/services/accountRepository.ts` agar menyimpan rekening custom langsung ke Supabase (`accountPersistenceMode = 'supabase'`), merekonsiliasi akun legacy secara idempoten, dan tidak lagi memaksakan daftar bank default kepada pengguna baru.
- **Verification & Reporting (`T8.1`–`T8.4`):** Terverifikasi RLS cross-tenant, sinkronisasi lintas perangkat, `npm run build` PASS, `20/20` Vitest PASS, serta merilis `docs/database/SUPABASE_MIGRATION_REPORT.md`.

---

## [v2.2.0] — 2026-11-29 (Alternative C — Luxury Minimalist Final Implementation)

### Changed & Implemented
- **Approved Visual Direction (`prototypes/alt-c-luxury-minimalist.html`):**
  - Menerapkan desain **Alternative C — Luxury Minimalist** (*Wealthsimple / Private Wealth Editorial*) ke seluruh aplikasi utama `src/`.
  - Tipografi `Instrument Serif` (editorial display & wordmark `Arta.`) + `Plus Jakarta Sans` (UI & tabular numbers `.font-numeric`).
  - Token radius & elevasi: `rounded-lux` (`20px`), `rounded-wallet` (`14px`), `rounded-card` (`16px`), `rounded-control` (`10px`), dan `--shadow-lux`.
- **AppShell & Dashboard (`T6.1`–`T6.2`):**
  - Mengganti sidebar admin menjadi **Floating Pill Navigation Dock** (akses penuh 10 modul lewat `Ikhtisar`, `Mutasi`, `Portofolio`, dropdown `Perencanaan`, dropdown `Analitik`) + **Mobile Floating Pill Dock**.
  - **Split Luxury Hero** dengan Net Worth editorial, 3-kolom metrik arus kas, **Recharts Dual-Line Spline Chart** 6 bulan (`buildSixMonthSeries()`, legend jelas, sumbu-Y mulai `0`), quick-entry chips di dekat `+ Catat / Transfer`, **Layered Wallet Stack**, dan **Arta Insight** akurat berbasis data aktual.
- **T6.5 Visual Fidelity Fixes & Regression Tests:**
  - **FIX 1:** Kartu rekening aktif pada Dark Mode memakai `bg-arta-elevated border border-arta-fg/20 border-l-2 border-l-arta-fg` (bebas glare `#F5F5F5`).
  - **FIX 2:** `buildSixMonthSeries()` deterministik + `isAnimationActive={false}` + `pb-[calc(9rem+env(safe-area-inset-bottom))]` agar 6 bulan (`Jun 26`–`Nov 26`) dan clearance dock mobile `375px` sempurna.
  - **FIX 3:** Komponen `SelectField` (`appearance-none` + custom SVG chevron) di seluruh form/modal dan `flex-wrap` untuk chip 1-Tap.
  - Menambahkan `src/lib/chartSeries.test.ts` (total **19/19 Vitest PASS**).
- **Launcher & Documentation (`T6.6`):**
  - Memperbarui `START_ARTA.bat` dengan pengecekan port otomatis (`5173`/`5174`/`5175`), dan merilis `docs/reports/FINAL_PROJECT_REPORT.md`.

---

## [v2.1.0] — 2026-11-29 (Swiss Monochrome Major UI/UX Redesign)

### Changed & Redesigned
- **Swiss Monochrome Design System (`docs/DESIGN_SYSTEM.md`, `index.html`, `tailwind.config.js`, `src/index.css`):**
  - Menghapus total identitas warna sky/blue/slate/navy, gradient dekoratif, backdrop blur, `JetBrains Mono`, dan `rounded-2xl`/`rounded-3xl` berlebihan.
  - Menerapkan palet **Swiss Monochrome**: Light Mode (`#FAFAF9` / `#FFFFFF` / `#141414`) & Dark Mode (`#101010` / `#181818` / `#F5F5F5`) dengan warna semantik terbatas (Income, Expense, Warning) dan custom account colors.
  - Mengganti tipografi menjadi single sans-serif family **`Inter`** dengan tabular lining figures (`font-numeric`), serta menghapus `user-scalable=no` untuk aksesibilitas zoom.
- **Editorial Broadsheet Grid & Refactor 19 Komponen/Halaman (`T5.3`–`T5.5`):**
  - Merombak `AppShell.tsx`, `AuthPage.tsx`, `DashboardPage.tsx` (Alternatif A: Net Worth masif, hairline `divide-x`/`divide-y`, unboxed ledger, unboxed `Arta Insight`), seluruh modal, serta 9 halaman lainnya (`AccountsPage`, `TransactionsPage`, `BudgetsPage`, `GoalsPage`, `RemindersPage`, `GiftsPage`, `AnalyticsPage`, `ArchivePage`, `SettingsPage`).
- **Backend Hardening (`T5.2`):**
  - Menambahkan `accountPersistenceMode` (`'supabase' | 'local_fallback'`), cascade rename (`transactions.account` & `goals.account`), delete protection guard, atomic transfer validation, rapid double-submit protection (`assertNotDuplicate`), serta compensation rollback untuk Goals & Reminders.
  - Menambahkan RPC `public.rename_user_account(UUID, TEXT)` pada draf migrasi `supabase/migrations/20261128_create_accounts_table.sql`.
- **Developer Experience:**
  - Menambahkan `START_ARTA.bat` untuk peluncuran instan di Windows.

---

## [v2.0.0] — 2026-11-28 (Total Rebuild)

### Added
- **Arsitektur Modern:** Membangun ulang aplikasi dengan React 19, TypeScript (strict), Vite 8, Tailwind CSS v3, Lucide Icons, Recharts, dan Zod.
- **Design System Premium Minimalist Fintech (`docs/DESIGN_SYSTEM.md`):**
  - Dual Mode: *Swiss Clean Studio* (Light Mode) dan *Obsidian Vault Fintech* (Dark Mode).
  - Tipografi monospaced tabular (`JetBrains Mono`) untuk presisi kolom angka Rupiah.
  - Navigasi adaptif: Collapsible Desktop Sidebar (`260px`/`72px`) + Ergonomic Mobile Bottom Navigation Bar + Slide-up Sheet.
- **Dynamic Accounts & Wallets (`accountRepository.ts`, `AccountsPage.tsx`):**
  - Manajemen rekening kustom per pengguna (Bank, Tunai, E-Wallet, Tabungan, Investasi, Deposito, Kartu Kredit/Kewajiban, atau jenis custom).
  - Kustomisasi institusi manual + autocomplete, icon picker, color swatches, saldo awal, penyesuaian saldo, arsip/restore tanpa menghapus riwayat transaksi.
  - Fallback kompatibilitas penuh terhadap akun legacy V1 yang tersimpan sebagai string di `transactions.account`.
- **Ledger & Business Logic Engine (`ledgerEngine.ts`):**
  - Kalkulasi saldo per rekening, total likuiditas, kewajiban, dan Net Worth (`Aset - Kewajiban`).
  - Eksklusi transaksi `Transfer` dari laporan pemasukan/pengeluaran untuk mencegah double-counting.
- **Fitur Lengkap:** Dashboard, Catat Instan 1-Tap, Transactions CRUD & Filter, Budget Monitor, Financial Goals (Setor/Tarik), Gift Planner, Payment Reminders & Cicilan, Recharts Analytics, Archive Bulanan, Arta Insight, Settings (Export CSV, Backup JSON, Privacy Mode).
- **Dokumentasi & Pengujian:** 18 dokumen arsitektur/audit/QA lengkap di `docs/` + 15 unit/schema/repository tests di Vitest (`100% PASS`) + E2E Browser Automation (`100% PASS`).
