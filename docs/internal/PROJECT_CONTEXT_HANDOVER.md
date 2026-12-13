# PROJECT CONTEXT EXTRACTION & TECHNICAL HANDOVER — ARTA V2

> **Dokumen ini memuat catatan historis read-only dan handover aktif di bawah.** Status implementasi terbaru dicatat terpisah agar klaim lama tidak disalahartikan sebagai status AI saat ini.

## Arta AI — active handover (2026-12-13)

- Produk: unified `Arta AI — Asisten Keuangan Pribadi`; tanpa mode switch atau checkbox konteks per percakapan.
- Consent per akun: checkout terbaru memuat implementasi lokal, kontrak di `docs/AI_CONSENT_API_CONTRACT.md`, dan migration `supabase/migrations/20261213000000_ai_user_preferences.sql`. Production apply/persistence belum terverifikasi dalam sesi ini.
- Privacy Mode menangguhkan financial reads/payload tanpa menghapus consent tersimpan. Revocation membersihkan state percakapan dan harus mencegah retrieval berikutnya.
- Financial reads wajib memakai JWT pengguna dan RLS. Service-role hanya untuk quota RPC internal.
- Acceptance fixture dan gates: `docs/ARTA_AI_ACCEPTANCE.md`.
- Uji targeted lokal terakhir: API/chat/ledger `29/29` lulus. Ini bukan bukti production migration, provider payload aktual, maupun production deployment.
- Jangan tandai Financial Assistant selesai sebelum schema/RLS, consent per akun, cross-user isolation, ledger accuracy, privacy suppression, dan delivery konteks production terbukti.

---

## 1. Project Overview

- **Nama Project:** Arta (`arta-finance-rebuild` / *Arta — Personal Wealth & Cash Flow*), versi rilis **v2.6.2**.
- **Deskripsi & Tujuan Utama:** Aplikasi web manajemen keuangan pribadi (*personal finance management*) yang dibangun ulang dari nol (*total rebuild*) untuk menggantikan aplikasi V1 (Vanilla JS single-file dengan rekening hardcoded) menjadi aplikasi modern berbasis React + TypeScript dengan desain *Luxury Minimalist* (*Monochrome Edition — Alternative C*).
- **Permasalahan yang Diselesaikan:**
  1. Menghilangkan keterbatasan 5 rekening hardcoded (`BCA`, `SeaBank`, `Bibit`, `E-Wallet`, `Tunai`) pada V1 menjadi sistem rekening/dompet dinamis yang spesifik per pengguna (*user-specific*) dan tersinkronisasi di cloud.
  2. Memperbaiki integritas ledger akuntansi personal (mencegah *double counting* antara saldo rekening, transfer internal, setoran/penarikan target tabungan, dan arus kas bulanan).
  3. Menutup celah keamanan RLS (*Row-Level Security*) warisan V1 pada tabel `transactions` dan `budgets`.
  4. Menghadirkan antarmuka editorial yang bersih, responsif (`320px`–`1920px`), mendukung Light & Dark Mode, serta dilengkapi visualisasi analitik interaktif dan *real-time savings progress preview*.
- **Target Pengguna:** Pengguna individu di Indonesia yang mengelola multi-rekening (bank, kas tunai, e-wallet, tabungan, investasi, deposito, kartu kredit/kewajiban) dalam mata uang default Rupiah (`IDR`).
- **Konsep & Nilai Utama:** *Luxury Minimalist Personal Wealth* — memadukan disiplin ledger keuangan yang akurat, privasi data (RLS + Balance Privacy Mode), dan tipografi editorial (*Instrument Serif* + *Plus Jakarta Sans*).
- **Latar Belakang Pengembangan:** Dibangun melalui alur kerja kolaboratif multi-agent (`@feature-analyst`, `@web-designer`, `@front-dev`, `@back-dev`) di bawah pengawasan pemilik project (`moammarzulfikar98-tech`) menggunakan workspace bersama `arta-finance-rebuild`, lalu dipublikasikan ke repository GitHub existing `moammarzulfikar98-tech/Pencatatan-keuangan` dan di-deploy ke Vercel (`https://pencatatan-keuangan-phi.vercel.app/`).

---

## 2. Technology Stack

Seluruh versi terverifikasi dari `package.json`, `vercel.json`, dan `.github/workflows/ci.yml`:

| Kategori | Teknologi | Versi / Detail Aktual |
|---|---|---|
| **Bahasa Pemrograman** | TypeScript | `^7.0.2` (`strict` mode) |
| **Frontend Framework** | React | `^19.3.1` (`react`, `react-dom`) |
| **Build Tool & Dev Server** | Vite + `@vitejs/plugin-react` | `^8.4.0` / `^6.3.0` |
| **Styling & UI** | Tailwind CSS + PostCSS + Autoprefixer | `^3.4.19` |
| **Utility Styling** | `clsx` + `tailwind-merge` | `^2.1.1` / `^3.7.1` |
| **Iconography** | `lucide-react` | `^1.83.0` |
| **Data Visualization** | `recharts` | `^3.11.2` |
| **Schema Validation** | `zod` | `^4.6.7` |
| **Backend-as-a-Service & DB** | Supabase (`@supabase/supabase-js`) + PostgreSQL | `^2.119.2` (Managed PostgreSQL) |
| **Authentication** | Supabase Auth | Email & Password (`persistSession: true`, `autoRefreshToken: true`) |
| **Testing Framework** | Vitest | `^5.1.2` (`vitest run`) |
| **Package Manager** | npm | Lockfile `package-lock.json` |
| **CI/CD** | GitHub Actions + Vercel Git Integration | Node.js `22` (CI), Node.js `24.x` (Vercel) |
| **Hosting & Deployment** | Vercel | Static SPA (`dist/`) + rewrite SPA di `vercel.json` |
| **External API / Services** | Google Fonts (`Instrument Serif`, `Plus Jakarta Sans`), `shields.io` (badges di README), `public.bot_users` (integrasi bot WhatsApp eksternal via `service_role`) | Tidak ada API AI eksternal/berbayar; *Arta Insight* bersifat *rule-based* lokal |

---

## 3. Project Structure

```text
arta-finance-rebuild/
├── .github/workflows/
│   └── ci.yml                       # GitHub Actions CI: npm ci, npx vitest run, npm run build
├── docs/
│   ├── screenshots/                 # Banner SVG & 10 screenshot demo sintetis untuk README.md
│   ├── AUTONOMOUS_WORKFLOW.md       # Aturan kerja otonom multi-agent
│   ├── BUG_REPORT.md                # Catatan defect & resolusi Phase 13 (BUG-P13-01..04)
│   ├── CHANGELOG.md                 # Riwayat perubahan v2.0.0 s/d v2.5.0
│   ├── DATABASE_SCHEMA.md           # Dokumentasi skema 7 tabel Supabase
│   ├── DESIGN_SYSTEM.md             # Spesifikasi Alternative C — Luxury Minimalist & Section 5 charts
│   ├── FEATURE_TEST_MATRIX.md       # Matriks 20 skenario E2E Phase 13 (TC-01 s/d TC-20)
│   ├── FINANCIAL_RECONCILIATION.md  # Rekonsiliasi saldo & perhitungan Phase 13
│   ├── FULL_FUNCTIONAL_AUDIT.md     # Log audit fungsional Phase 13
│   ├── HANDOFF.md & TASK_BOARD.md   # Pelacakan milestone T1.1 s/d T13.7
│   └── ...                          # Dokumen audit arsitektur, keamanan, migrasi, & rollback
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   └── AppShell.tsx         # Header wordmark Arta., Desktop Floating Pill Dock, Mobile Bottom Dock, & Sheet Menu
│   │   ├── modals/
│   │   │   ├── AccountFormModal.tsx         # Form tambah/edit rekening dinamis + icon/color picker
│   │   │   ├── BalanceAdjustmentModal.tsx   # Form penyesuaian saldo fisik
│   │   │   └── QuickTransactionModal.tsx    # Modal + Catat (Pengeluaran, Pemasukan, Transfer, 1-Tap Presets)
│   │   └── ui/
│   │       ├── AccountBadge.tsx     # Badge icon & warna custom rekening
│   │       ├── EmptyState.tsx       # Intentional empty state component
│   │       ├── Modal.tsx            # Base modal & mobile bottom-sheet wrapper
│   │       ├── MoneyText.tsx        # Format Rupiah + tabular-nums + Privacy Mode masking
│   │       └── SelectField.tsx      # Custom <select> appearance-none + SVG chevron
│   ├── hooks/
│   │   ├── useArtaData.tsx          # Central Data Context (fetch parallel, computed ledger metrics, CRUD mutations)
│   │   ├── useAuth.tsx              # Auth Context (session listener, signIn, signUp, signOut)
│   │   ├── useTheme.tsx             # Light/Dark Mode state (arta_v2_theme di localStorage)
│   │   └── useToast.tsx             # Toast notification system
│   ├── lib/
│   │   ├── chartSeries.test.ts      # Unit tests agregasi 6 bulan & transfer exclusion
│   │   ├── savingsProgress.ts       # Pure logic perhitungan real-time progress tabungan (Setor & Tarik)
│   │   ├── savingsProgress.test.ts  # Unit tests savingsProgress
│   │   └── utils.ts                 # cn(), formatRupiah(), formatCompactRupiah(), buildSixMonthSeries(), getCategoryColor()
│   ├── pages/
│   │   ├── AccountsPage.tsx         # Dompet & Rekening (CRUD, arsip/restore, transfer, reorder, history)
│   │   ├── AnalyticsPage.tsx        # Dual-Line Spline Area Chart 6 bulan + Muted 8-Color Donut Chart
│   │   ├── ArchivePage.tsx          # Rekap keuangan bulanan & modal drilldown mutasi
│   │   ├── AuthPage.tsx             # Halaman Login & Register editorial monochrome
│   │   ├── BudgetsPage.tsx          # Manajemen batas anggaran per kategori & bulan
│   │   ├── DashboardPage.tsx        # Beranda Split Hero (Net Worth, 6-month spline, Layered Wallet Stack, Arta Insight)
│   │   ├── GiftsPage.tsx            # Gift Planner (countdown hari & status beli)
│   │   ├── GoalsPage.tsx            # Target Tabungan + Modal Setor/Tarik Real-Time Progress Preview
│   │   ├── RemindersPage.tsx        # Pengingat Tagihan & Cicilan + Modal Bayar potong saldo
│   │   ├── SettingsPage.tsx         # Profil, Theme, Privacy Mode, Export CSV, Backup JSON, Logout
│   │   └── TransactionsPage.tsx     # Ledger mutasi dikelompokkan per tanggal, search/filter/sort/edit/delete
│   ├── services/
│   │   ├── accountRepository.ts     # CRUD rekening ke public.accounts + fallback localStorage + cascade rename
│   │   ├── authService.ts           # Wrapper Supabase Auth
│   │   ├── budgetRepository.ts      # CRUD public.budgets
│   │   ├── giftRepository.ts        # CRUD public.gift_tracker
│   │   ├── goalRepository.ts        # CRUD public.goals + compensation rollback
│   │   ├── ledgerEngine.ts          # Pure business logic: saldo, Net Worth, cashflow, budget status, isInternalLedgerMove
│   │   ├── reminderRepository.ts    # CRUD public.payment_reminders + compensation rollback
│   │   ├── supabase.ts              # Inisialisasi Supabase client
│   │   ├── transactionRepository.ts # CRUD public.transactions + transfer atomik + assertNotDuplicate
│   │   └── *.test.ts                # Unit & contract tests (ledgerEngine, accountRepository, rlsSecurity)
│   ├── types/
│   │   ├── database.ts              # TypeScript interfaces entitas DB
│   │   ├── schemas.ts               # Validasi Zod untuk seluruh payload input
│   │   └── schemas.test.ts          # Unit tests validasi Zod
│   ├── App.tsx                      # Entry routing berbasis state & Auth Guard
│   ├── main.tsx                     # ReactDOM mount point
│   └── index.css                    # CSS variables tema Light/Dark, .font-numeric, .lux-card
├── supabase/migrations/             # 2 file migrasi SQL inkremental V2
├── .env.example                     # Placeholder environment variables
├── .gitignore                       # Mengecualikan .env, dist, node_modules, backups, qa_shots
├── AGENTS.md                        # Instruksi level project untuk multi-agent
├── docs/reports/FINAL_PROJECT_REPORT.md          # Laporan konsolidasi akhir implementasi
├── index.html                       # HTML entry point & Google Fonts loader
├── package.json                     # Dependencies & npm scripts
├── START_ARTA.bat                   # Launcher Windows lokal
├── tailwind.config.js               # Design tokens arta-*, font-serif, font-sans, shadow-lux
├── tsconfig.json                    # TypeScript strict config + path alias @/* -> src/*
├── vercel.json                      # Konfigurasi Vite SPA & rewrites Vercel
└── vite.config.ts                   # Konfigurasi Vite & alias @/*
```

---

## 4. System Architecture

- **Arsitektur Aplikasi:** *Client-Side Single-Page Application (SPA)* dengan *Thick Client Ledger* yang berkomunikasi langsung ke Supabase PostgreSQL melalui REST/PostgREST (`@supabase/supabase-js`) dengan perlindungan *Row-Level Security (RLS)*. Tidak ada custom Node/Express backend tersendiri.
- **Alur Data & Design Pattern:**
  - **Repository Pattern (`src/services/*Repository.ts`):** Memisahkan akses Supabase dari komponen UI. `accountRepository.ts` menyediakan deteksi tabel `public.accounts` dan status `AccountPersistenceMode` (`'supabase' | 'local_fallback'`).
  - **Pure Ledger Engine (`src/services/ledgerEngine.ts`):** Seluruh perhitungan saldo per rekening, *Net Worth*, *Monthly Cashflow*, dan *Budget Status* dihitung secara deterministik di memori dari state `accounts`, `transactions`, `budgets`, dan `goals`.
  - **Compensation Rollback Pattern:** Karena operasi multi-tabel dari klien (misal setor Goal = update `goals.saved_amount` + insert `transactions`) tidak dibungkus satu SQL transaction dari frontend, `goalRepository.ts` dan `reminderRepository.ts` mengimplementasikan rollback kompensasi jika langkah kedua gagal.
  - **Anti-Duplicate Guard (`assertNotDuplicate`):** `transactionRepository.ts` mencegah *double submission* cepat dalam jendela waktu 2 detik untuk payload identik.
- **State Management:**
  - React Context berlapis di `src/App.tsx`: `ThemeProvider` $\rightarrow$ `ToastProvider` $\rightarrow$ `AuthProvider` $\rightarrow$ `MainApp` $\rightarrow$ `ArtaDataProvider`.
  - `useArtaData` memuat ke-6 entitas secara paralel (`Promise.all`) saat `user` aktif dan menyinkronkan mutasi ke Supabase lalu memperbarui state lokal.
- **Routing:** State-based navigation melalui `activePage` (`useState<ActivePage>('dashboard')` di `src/App.tsx`), bukan URL router (`react-router-dom` tidak digunakan). `vercel.json` menyediakan fallback rewrite `/(.*) -> /index.html` sehingga akses path langsung tidak menghasilkan 404.
- **Authentication & Authorization Flow:**
  - `AuthProvider` (`useAuth.tsx`) membaca `supabase.auth.getSession()` dan mendengarkan `onAuthStateChange`.
  - Jika `user === null`, `MainApp` merender `AuthPage` (*fail-closed*).
  - Otorisasi data sepenuhnya ditegakkan di layer database melalui RLS (`auth.uid() = user_id`), ditambah filter eksplisit `.eq('user_id', userId)` di setiap repository.

---

## 5. Features and Functionality

### A. Fully Implemented (Terverifikasi End-to-End di Production)
1. **Authentication (`AuthPage.tsx`, `useAuth.tsx`, `authService.ts`):** Login, Registrasi akun baru (tanpa paksaan rekening bank hardcoded), Logout, error feedback (`Email atau password salah`), persistensi sesi setelah refresh/buka tab baru, dan proteksi akses tanpa login.
2. **Dashboard / Beranda (`DashboardPage.tsx`):** Split Luxury Hero menampilkan *Total Kekayaan Bersih* (`Net Worth` termasuk saldo rekening + `goals.saved_amount` - kewajiban), metrik Pemasukan/Pengeluaran/Surplus Bersih/Rasio Simpan, *Dual-Line Spline Chart* 6 bulan, Quick-Entry chips + CTA `+ Catat / Transfer`, *Layered Wallet Stack*, *Arta Insight* kontekstual berbasis rule, Aktivitas Terkini, dan Alokasi & Target.
3. **Catat Instan & Modal Transaksi (`QuickTransactionModal.tsx`):** Tambah Pengeluaran, Pemasukan, Transfer Antar Rekening, dan 4 preset 1-Tap (*Kopi*, *Makan*, *Bensin*, *Parkir*).
4. **Transactions Ledger (`TransactionsPage.tsx`, `transactionRepository.ts`):** Daftar mutasi dikelompokkan per tanggal, pencarian teks, filter Tipe & Rekening, sorting (Terbaru/Terlama/Nominal Tertinggi), edit (nominal & deskripsi), hapus transaksi, dan validasi Zod.
5. **Dynamic Accounts & Wallets (`AccountsPage.tsx`, `AccountFormModal.tsx`, `BalanceAdjustmentModal.tsx`, `accountRepository.ts`):** Buat rekening custom (8 tipe + custom label, institusi bebas/autocomplete, saldo awal, icon picker, 9 color swatches, opsi aset/kewajiban/net worth), edit & cascade rename atomik (`rename_user_account` RPC + update `transactions`/`goals`), reorder urutan, archive/restore, delete guard (menolak hapus akun yang memiliki mutasi), duplicate name guard, transfer antar rekening, balance adjustment, dan riwayat mutasi per rekening.
6. **Monthly Budgets (`BudgetsPage.tsx`, `budgetRepository.ts`):** Buat/edit/hapus batas anggaran per kategori & bulan (`YYYY-MM`), hitung pengeluaran aktual (mengecualikan transfer & pergerakan internal), indikator `Aman`, `Warning` ($\ge 80\%$), dan `Over` ($\ge 100\%$).
7. **Savings Goals & Real-Time Progress Preview (`GoalsPage.tsx`, `savingsProgress.ts`, `goalRepository.ts`):** Buat/edit/hapus target tabungan, setor & tarik dana terhubung ke rekening dengan *real-time segmented progress bar* 3 bagian di modal (tanpa request Supabase saat mengetik), format ribuan otomatis, badge `"Target tercapai!"` ($\ge 100\%$), validasi saldo rekening/tabungan, dan tanpa double counting di ledger.
8. **Bills & Payment Reminders (`RemindersPage.tsx`, `reminderRepository.ts`):** Buat/hapus tagihan & cicilan (tenor & jatuh tempo), deteksi overdue/mendekati jatuh tempo, dan bayar tagihan/cicilan yang memotong saldo rekening terkait.
9. **Gift Planner (`GiftsPage.tsx`, `giftRepository.ts`):** Buat/hapus rencana hadiah (nama, budget, kategori, tanggal acara, catatan, countdown hari) dan toggle status `Belum Dibeli` / `Sudah Dibeli`.
10. **Financial Analytics (`AnalyticsPage.tsx`):** *Dual-Line Spline Area Chart* 6 bulan (`#648C78` Pemasukan & `#CB8580` Pengeluaran, Y-axis mulai 0, eksklusi transfer & setor/tarik goal) dan *Donut Chart Distribusi Pengeluaran* (8 muted colors deterministik via `getCategoryColor()`, center label total pengeluaran, legend + nominal + persentase).
11. **Archive (`ArchivePage.tsx`):** Rekap keuangan bulanan dan modal drilldown daftar transaksi per bulan. *(Lihat catatan teknis inkonsistensi di Section 9).*
12. **Settings, Export & Privacy (`SettingsPage.tsx`, `useTheme.tsx`, `MoneyText.tsx`):** Toggle Light/Dark Mode (persisten di `localStorage`), Balance Privacy Mode (`Rp ••••••` pada UI & `•••` pada Y-axis chart), Export CSV transaksi, Backup JSON lengkap, dan Logout.

### B. Partially Implemented
- **Cross-Device Synchronization (`useArtaData.tsx`):** Tersinkronisasi ke Supabase cloud saat login, load awal, mutasi, atau refresh/reload manual; **belum** menggunakan Supabase Realtime WebSocket subscription otomatis antar-device yang terbuka bersamaan.
- **Edit Transaksi (`TransactionsPage.tsx`):** Mendukung edit nominal dan deskripsi, namun **belum** menyediakan edit kategori, tanggal, atau rekening pada modal edit transaksi.
- **Privacy Mode pada Rasio Persentase (`DashboardPage.tsx`, `AnalyticsPage.tsx`):** Nominal Rupiah dan label sumbu-Y chart sudah dimasker, namun angka persentase (`Rasio Tabungan %`, persentase Donut/Budget/Goal) tetap terlihat saat `privacyMode` aktif.

### C. Planned but Not Implemented (Dari `README.md` Roadmap)
- Konversi multi-mata uang (*FX rate display*).
- Template penjadwalan otomatis transaksi berulang (*recurring auto-scheduling*).
- Script SQL *full-schema bootstrap* tunggal untuk provisioning database kosong dari nol.
- Dukungan *Progressive Web App (PWA)* offline caching & install prompt.
- Password Reset UI, Edit tanggal/kategori/rekening transaksi, Filter rentang tanggal kustom, & Pagination daftar transaksi (teridentifikasi sebagai `NOT APPLICABLE` pada Audit Phase 13).

### D. Broken or Not Working Properly
- **Tidak ada bug Critical/High terbuka saat ini.** Keempat bug yang ditemukan pada Phase 13 (`BUG-P13-01` s/d `BUG-P13-04`) telah diperbaiki, di-deploy ke production, dan lulus retest.
- `AUD-ARCH-001` — **FIXED:** Archive kini memakai `summarizeArchiveTransactions()` dan `isInternalLedgerMove()`; transfer internal serta Setor/Cairkan Goal dikecualikan dari total cashflow konsumtif. Regression test tersedia di `src/services/ledgerEngine.test.ts`.

---

## 6. Database and Data Model

Database berjalan di **Supabase PostgreSQL** (project ref `tcmngkjrgkmtvdnyydqc`).

### 6.1 Tabel Utama & Relasi (`src/types/database.ts` & `docs/database/DATABASE_SCHEMA.md`)
Seluruh 6 tabel aplikasi terikat ke `auth.users(id)` melalui kolom `user_id UUID`:

1. **`public.accounts`** *(Dibuat oleh V2 via migrasi `20261128_create_accounts_table.sql`, version `20261129112758`)*
   - Kolom: `id (UUID PK)`, `user_id (UUID FK -> auth.users)`, `name (TEXT)`, `account_type`, `custom_type_label`, `institution_name`, `initial_balance (NUMERIC)`, `initial_balance_date (DATE)`, `currency`, `icon`, `color`, `notes`, `include_in_net_worth (BOOLEAN)`, `is_liability (BOOLEAN)`, `is_archived (BOOLEAN)`, `sort_order (INTEGER)`, `created_at`, `updated_at`.
   - Constraint: `UNIQUE(user_id, name)`.
   - RLS: Owner-only (`auth.uid() = user_id`).
   - RPC: `public.rename_user_account(p_account_id UUID, p_new_name TEXT)` (`SECURITY INVOKER`, `SET search_path = pg_catalog, public`) — mengubah nama rekening sekaligus meng-update `public.transactions.account` dan `public.goals.account` secara atomik.
2. **`public.transactions`** *(Tabel warisan V1)*
   - Kolom: `id (BIGINT PK)`, `user_id (UUID)`, `type ('income' | 'expense')`, `description (TEXT)`, `amount (NUMERIC)`, `account (TEXT)`, `category (TEXT)`, `transaction_date (DATE)`, `created_at`.
   - Catatan relasi: Menghubungkan transaksi ke rekening melalui **string nama rekening** (`account = accounts.name`), bukan `account_id` FK.
3. **`public.budgets`** *(Tabel warisan V1)*
   - Kolom: `id (BIGINT PK)`, `user_id`, `category (TEXT)`, `budget_limit (NUMERIC)`, `period (TEXT 'YYYY-MM')`, `created_at`.
4. **`public.goals`** *(Tabel warisan V1)*
   - Kolom: `id (BIGINT PK)`, `user_id`, `name (TEXT)`, `target_amount (NUMERIC)`, `saved_amount (NUMERIC)`, `account (TEXT)`, `category (TEXT)`, `target_date (DATE)`, `created_at`.
5. **`public.gift_tracker`** *(Tabel warisan V1)*
   - Kolom: `id (UUID PK)`, `user_id`, `gift_name (TEXT)`, `amount (NUMERIC)`, `category (TEXT)`, `event_date (DATE)`, `status ('Belum Dibeli' | 'Sudah Dibeli')`, `note (TEXT)`, `created_at`.
6. **`public.payment_reminders`** *(Tabel warisan V1)*
   - Kolom: `id (UUID PK)`, `user_id`, `title (TEXT)`, `total_amount (NUMERIC NOT NULL)`, `paid_amount (NUMERIC)`, `due_date (DATE)`, `category (TEXT)`, `is_recurring (BOOLEAN)`, `monthly_amount (NUMERIC)`, `tenor_bulan (INTEGER)`, `note (TEXT)`, `created_at`.
7. **`public.bot_users`** *(Tabel eksternal bot WhatsApp)*
   - Kolom: `wa_number`, `user_id`, `name`, `created_at`. RLS aktif dengan `0` policy untuk klien (`default-deny` bagi `anon`/`authenticated`; diakses bot eksternal menggunakan `service_role`).

### 6.2 Validasi Data & Migrasi
- **Validasi:** Ditegakkan di klien menggunakan **Zod** (`src/types/schemas.ts`) dan constraint PostgreSQL (`NOT NULL`, `UNIQUE(user_id, name)`).
- **Migrasi Tersedia (`supabase/migrations/`):**
  - `20261128_create_accounts_table.sql` (sudah dieksekusi di production: `20261129112758`).
  - `20261202_security_rls_remediation.sql` (sudah dieksekusi di production: `20261202170007`, menghapus policy permisif `{public}`/`{anon}` warisan V1 pada `transactions` & `budgets`).
- **Keterbatasan Seeding/Bootstrap:** Tidak ada script SQL bootstrap untuk ke-5 tabel warisan V1 di dalam repo (hanya didokumentasikan di `docs/database/DATABASE_SCHEMA.md`). Tidak ada seeding rekening default paksa bagi user baru.

---

## 7. UI/UX and Design System

- **Konsep Desain:** *Contemporary Premium Fintech — Monochrome Edition (Alternative C: Luxury Minimalist)* (`docs/DESIGN_SYSTEM.md`, `prototypes/alt-c-luxury-minimalist.html`).
- **Color Palette (CSS Variables di `src/index.css` & `tailwind.config.js`):**
  - **Light Mode:** Background `#FAFAF9`, Surface `#FFFFFF`, Elevated `#F5F5F4`, FG `#141414`, Secondary `#292524`, Muted `#78716C`, Border `#E7E5E4`, Primary CTA `#141414` (text `#FFFFFF`).
  - **Dark Mode:** Background `#101010`, Surface `#181818`, Elevated `#222222`, FG `#F5F5F5`, Secondary `#D4D4D4`, Muted `#A3A3A3`, Border `#303030`, Primary CTA `#F5F5F5` (text `#141414`).
  - **Semantic:** Income `#15803D` / `#4ADE80`, Expense `#B91C1C` / `#F87171`, Warning `#B45309` / `#FBBF24`, Transfer `#525252` / `#A3A3A3`.
  - **Chart Kategori (`CATEGORY_PALETTE`):** `#648C78`, `#7494B8`, `#D5A45F`, `#A18BB9`, `#CB8580`, `#C18B72`, `#609B9B`, `#8186B5`.
- **Typography:** `Instrument Serif` (`font-serif`) untuk wordmark `Arta.`, heading utama, modal title, dan Net Worth; `Plus Jakarta Sans` (`font-sans`) + `.font-numeric` (`tabular-nums`) untuk UI dan nominal Rupiah.
- **Layout & Navigation (`AppShell.tsx`):**
  - Desktop: Top header editorial + **Floating Pill Navigation Dock** (5 item utama: `Beranda`, `Transaksi`, `Dompet & Rekening`, dropdown `Perencanaan`, dropdown `Analitik`) + tombol circle Privacy, Theme, Settings, & `+ Catat`.
  - Mobile (`320px`–`1023px`): **Mobile Floating Pill Dock** di bawah layar (`Beranda`, `Transaksi`, `+ Catat`, `Dompet & Rekening`, `Menu` sheet) dengan `pb-[calc(9rem+env(safe-area-inset-bottom))]`.
- **Responsive & Dual Mode:** Teruji pada `1440×900`, `1280×800`, `768×1024`, `430×932`, `390×844`, `375×812`, dan `320×640` (Light & Dark Mode) dengan `overflowX: False` dan `dockOverflow: False`.
- **Kekurangan UI/UX Terverifikasi:** Label X-axis chart 6 bulan tampak rapat pada viewport `320px`; persentase `Rasio Tabungan %` tidak ikut termasker saat `Privacy Mode` aktif; kartu `Dompet & Aset` di Beranda dapat menyisakan ruang kosong saat jumlah rekening sedikit (1–2 rekening).

---

## 8. Current Development Progress

- **Status Saat Ini:** **Phase 1 s/d Phase 14 selesai.** Aplikasi Arta V2 (`v2.6.0`) live di **`https://pencatatan-keuangan-phi.vercel.app/`** dan tersinkron ke GitHub **`https://github.com/moammarzulfikar98-tech/Pencatatan-keuangan`** (branch `main`, visibility `PUBLIC`).
- **Fitur Terakhir Dikerjakan:**
  - *Phase 11:* Muted 8-color Donut Chart, Dual-Line Spline Area Chart 6 bulan, dan Real-Time Savings Progress Preview pada modal Setor/Tarik Goal.
  - *Phase 12:* Sanitasi keamanan, `README.md` profesional, 10 demo screenshots sintetis, GitHub Actions CI, dan Release `v2.5.0`.
  - *Phase 13:* Full E2E Functional Audit di live production (`20/20` TC PASS, perbaikan `BUG-P13-01..04`, cleanup data QA).
- **Git Status & Recent Commits (`main`):**
  - Working tree bersih (`git status -s` kosong).
  - `db5b544` — `docs: complete Phase 13 sign-off (T13.7)`
  - `57f5f0d` — `fix: resolve Phase 13 E2E audit bugs (BUG-P13-01..04) and add audit reports`
  - `e039d89` — `feat: release Arta v2.5.0 with analytics and savings progress enhancements`
- **Keputusan Teknis Penting:**
  1. Mempertahankan kolom `transactions.account` dan `goals.account` bertipe `TEXT` demi kompatibilitas 100% dengan aplikasi V1 & bot WhatsApp eksternal, lalu mengikat konsistensi rename melalui RPC `rename_user_account` + cascade update.
  2. Mempertahankan `local_fallback` di `accountRepository.ts` agar aplikasi tetap tangguh bila tabel `accounts` tidak terjangkau, sembari mengekspos indikator `accountPersistenceMode` secara transparan di UI.

---

## 9. Known Issues and Technical Debt

### 9.1 Masalah yang Sudah Terverifikasi dari Inspeksi Kode & Audit Aktual
1. **AUD-ARCH-001 — FIXED:** `ArchivePage.tsx` kini memakai `summarizeArchiveTransactions()` dari `ledgerEngine.ts`, yang memanggil `isInternalLedgerMove(tx)`. Transfer internal dan `Setor Goal:` / `Cairkan Goal:` tetap tercatat dalam jumlah mutasi/detail, namun dikecualikan dari total pemasukan/pengeluaran konsumtif. Regression test tersedia di `src/services/ledgerEngine.test.ts`.
2. **Integritas Relasi Rekening Berbasis Nama (`TEXT`) vs UUID FK:**
   - `transactions.account` dan `goals.account` berelasi via string `name`, bukan foreign key `account_id`. Risiko error bila terjadi perubahan manual langsung di database tanpa melalui `rename_user_account()`.
3. **Keterbatasan `Privacy Mode` & Layar `320px` (Verified Visual QA Phase 13):**
   - Persentase `Rasio Tabungan %` masih tampil saat `Privacy Mode` aktif; label X-axis chart di `320px` cukup rapat.
4. **Bundle Size Warning saat Build (`npm run build`):**
   - Vite melaporkan chunk JS utama `dist/assets/index-*.js` berukuran `~1,081 kB` (`> 500 kB` sebelum gzip, `~296 kB` gzip) karena seluruh halaman dan Recharts dimuat dalam satu bundle tanpa `React.lazy()` / manual chunking.
5. **Keterbatasan Supabase Free Plan:**
   - `auth_leaked_password_protection` (HaveIBeenPwned) dan *Supabase Daily Backups / PITR* belum aktif karena keterbatasan paket Free Plan.

### 9.2 Potensi Risiko yang Membutuhkan Perhatian / Pengujian Lanjutan
- **Race Condition Operasi Multi-Tabel Tanpa SQL Transaction:** Setor/Tarik Goal dan Bayar Reminder menjalankan 2 query terpisah dari klien (update tabel target + insert `transactions`). Meskipun sudah dilengkapi *compensation rollback* di repository, kegagalan jaringan di antara 2 request tetap berisiko kecil jika browser ditutup mendadak sebelum rollback selesai (ideal jangka panjang: pindahkan ke PostgreSQL RPC atomik).
- **Tidak Ada URL Routing (`react-router-dom`):** Navigasi memakai `useState<ActivePage>`, sehingga tombol Back/Forward browser tidak berpindah antar-halaman internal (`Beranda` $\leftrightarrow$ `Transaksi`) dan deep-link `/transaksi` selalu mendarat di `dashboard`.

---

## 10. Development Workflow

- **Instalasi & Menjalankan Lokal:**
  ```bash
  git clone https://github.com/moammarzulfikar98-tech/Pencatatan-keuangan.git
  cd Pencatatan-keuangan
  npm install
  cp .env.example .env.local
  npm run dev
  ```
  *(Alternatif Windows: jalankan `START_ARTA.bat` yang otomatis mengecek Node/npm, menginstal dependencies jika belum ada, dan memilih port aman `5173`/`5174`/`5175`.)*
- **Environment Variables yang Diperlukan (Nama Variabel Saja):**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- **Build & Testing Commands:**
  - `npx vitest run` (atau `npm test`) — **30/30 PASS** (6 test files)
  - `npm run build` (`tsc && vite build`) — **PASS** (0 errors)
  - `npm run preview` — Preview build produksi lokal
- **Deployment Workflow:**
  - Push ke branch `main` di `moammarzulfikar98-tech/Pencatatan-keuangan` otomatis menjalankan GitHub Actions CI (`.github/workflows/ci.yml`: `npm ci`, `npx vitest run`, `npm run build`) dan memicu Vercel Production Deployment (`vercel.json`) ke `https://pencatatan-keuangan-phi.vercel.app/`.
  - Rollback deployment V1 (`dpl_HRu7aWnggyQPBYrSc35mpFn5Y7XY`) tetap tersimpan di Vercel.
- **Coding Conventions & Branching:**
  - TypeScript `strict: true`, path alias `@/* -> src/*`, validasi payload memakai Zod (`src/types/schemas.ts`), styling memakai token `arta-*`.
  - Branch tunggal aktif `main` dengan commit konvensional (`feat:`, `fix:`, `docs:`).

---

## 11. Developer Preferences and Constraints

Berdasarkan riwayat project dan aturan kerja di `AGENTS.md` / `docs/internal/AUTONOMOUS_WORKFLOW.md`:
- **Preferensi Desain:** Pertahankan **Alternative C — Luxury Minimalist (Monochrome Edition)** (*Instrument Serif* + *Plus Jakarta Sans*, `rounded-lux` 20px, `--shadow-lux`, semantic colors terbatas). **Dilarang** mengubah ke desain admin template generik atau palet sky-blue/slate.
- **Preferensi Bahasa & Mata Uang:** Bahasa Indonesia sebagai bahasa utama UI aplikasi; format Rupiah (`IDR`) dengan angka tabular (`font-numeric`); `README.md` portofolio dalam bahasa Inggris.
- **Preferensi QA & Keamanan:**
  - Pengujian fitur wajib menggunakan **akun QA terisolasi** dan **headed browser** — **dilarang keras** mengubah/menghapus data keuangan pribadi user atau melakukan database reset.
  - Tidak boleh melonggarkan kebijakan RLS, mengekspos credentials/PII, melakukan *force push*, atau melakukan upgrade berbayar (tetap pada Supabase Free Plan & Vercel Hobby/existing).
  - Jangan membuat project Supabase atau Vercel baru.
  - Pertahankan kompatibilitas tabel `public.bot_users` (dipakai oleh bot WhatsApp eksternal via `service_role`).

---

## 12. Roadmap and Next Steps

### A. Roadmap yang Sudah Disepakati Sebelumnya (Tercatat di `README.md` & `FEATURE_TEST_MATRIX.md`)
1. Konversi multi-mata uang & tampilan kurs FX.
2. Template penjadwalan otomatis transaksi berulang (*recurring auto-scheduling*).
3. Script SQL *full-schema bootstrap* untuk provisioning database Supabase baru dari nol.
4. Dukungan PWA (*offline caching* & *install prompt*).

### B. Rekomendasi Peningkatan Teknis & UI/UX Baru (Berdasarkan Temuan Audit)
1. **[High — Integritas Data] Perbaiki `ArchivePage.tsx`:** Terapkan `isInternalLedgerMove(tx)` pada kalkulasi rekap bulanan di `src/pages/ArchivePage.tsx` agar nominal Pemasukan/Pengeluaran di Arsip konsisten dengan Dashboard & Analitik (tidak menghitung transfer & setor/tarik goal).
2. **[Medium — UX & Fungsional] Lengkapi Edit Transaksi & Filter:** Tambahkan edit kategori, tanggal, dan rekening pada modal edit di `TransactionsPage.tsx`, filter rentang tanggal kustom, pagination/virtualization untuk histori panjang, serta UI Password Reset di `AuthPage.tsx`.
3. **[Medium — Privacy & Mobile Polish] Sempurnakan `Privacy Mode` & Viewport `320px`:** Masker persentase `Rasio Tabungan %` saat `Privacy Mode` aktif dan beri rotasi/interval label X-axis yang lebih lega di `320px`.
4. **[Low — Arsitektur & Performa] Code Splitting & Atomic RPC:** Terapkan `React.lazy()` + `manualChunks` di `vite.config.ts` untuk memangkas ukuran bundle awal (`1.08 MB`), pertimbangkan URL routing (`react-router-dom`) untuk dukungan Back/Forward browser, serta pindahkan mutasi multi-tabel (Setor/Tarik Goal & Bayar Tagihan) ke PostgreSQL RPC atomik.

---

## 13. AI-to-AI Handover Summary

Kepada AI Assistant berikutnya yang membantu pengembangan **Arta (`Pencatatan-keuangan`)**:

1. **Kondisi Aktual Project:** Arta V2 (`v2.5.0`) sudah selesai dibangun ulang dan **live di production** (`https://pencatatan-keuangan-phi.vercel.app/`), terhubung ke repo GitHub publik **`https://github.com/moammarzulfikar98-tech/Pencatatan-keuangan`** (branch `main`, commit terbaru `db5b544`), dengan **30/30 Vitest PASS**, **`npm run build` PASS**, dan CI GitHub Actions hijau.
2. **Arsitektur Inti yang Wajib Dipahami:**
   - Frontend adalah **React 19 + TypeScript + Vite 8 + Tailwind CSS v3 + Recharts + Zod**, berkomunikasi langsung ke **Supabase PostgreSQL** (`@supabase/supabase-js`) dengan **RLS ketat** (`auth.uid() = user_id` pada 6 tabel aplikasi, plus `public.bot_users` yang default-deny untuk klien dan diakses bot WhatsApp eksternal via `service_role`).
   - Routing halaman menggunakan React state (`activePage` di `src/App.tsx`), bukan URL router.
   - Relasi transaksi & goals ke rekening menggunakan **nama rekening (`TEXT`)**, bukan FK `account_id`, demi menjaga kompatibilitas V1 dan bot WhatsApp; rename rekening ditangani atomik via RPC `public.rename_user_account(UUID, TEXT)`.
   - Kalkulasi keuangan berada di `src/services/ledgerEngine.ts`. Gunakan selalu `isInternalLedgerMove(tx)` agar `Transfer` dan `Setor Goal:`/`Cairkan Goal:` tidak terhitung sebagai Pemasukan/Pengeluaran konsumtif (*perhatian: `src/pages/ArchivePage.tsx` saat ini masih belum memakai helper ini — prioritaskan perbaikan ini bila menyentuh modul laporan*).
3. **Batasan Ketat dari Pemilik Project:**
   - **Jangan** mengubah desain menjauh dari **Alternative C — Luxury Minimalist** (`Instrument Serif` + `Plus Jakarta Sans`, palet monochrome `#FAFAF9`/`#101010`, semantic colors terbatas).
   - **Jangan** menyarankan solusi yang mengharuskan upgrade berbayar Supabase/Vercel, menghapus/mereset data user, melemahkan RLS, atau memutus skema `public.bot_users`.
   - Setiap push ke `main` akan langsung memicu **GitHub Actions CI** dan **auto-deploy Vercel Production**, sehingga pastikan `npx vitest run` dan `npm run build` lulus serta bebas PII/credentials sebelum commit/push.
