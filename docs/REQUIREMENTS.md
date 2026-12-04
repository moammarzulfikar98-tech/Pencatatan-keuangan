# PRODUCT REQUIREMENTS DOCUMENT (PRD) — ARTA V2

## 1. Tujuan Produk & Target Pengguna
- **Tujuan:** Membangun ulang aplikasi Catatan Keuangan pribadi dengan standar *Premium Minimalist Fintech* yang memadukan keteraturan akuntansi ledger personal, fleksibilitas rekening dinamis, serta kompatibilitas penuh terhadap data Supabase existing.
- **Target Pengguna:** Pengguna individu di Indonesia yang mengelola multi-rekening (bank, e-wallet, kas tunai, investasi, kewajiban/kartu kredit) dalam mata uang Rupiah (IDR).

## 2. Tech Stack Keputusan
- **Frontend Framework:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS + Custom Design Tokens (Light & Dark Mode)
- **Icons & Charts:** Lucide React (`lucide-react`), Recharts (`recharts`)
- **Validation & State:** Zod, TanStack Query (opsional/jika kompleks) + React Context / Custom Hooks
- **Backend / BaaS:** Supabase (`@supabase/supabase-js` v2)
- **Testing:** Vitest + React Testing Library + Chrome DevTools / Headed Browser E2E

## 3. Functional Requirements & Business Logic

### FR-01: Authentication & Backward Compatibility
- Login, Register, Logout, Session Persistence, Protected Routes.
- Akun existing (`[REDACTED_USER_EMAIL]` dan user existing lain) langsung dapat login dan melihat seluruh datanya tanpa migrasi manual oleh user.

### FR-02: Dynamic Accounts & Wallets (HIGH PRIORITY)
- User dapat membuat rekening kustom tanpa terikat bank tertentu.
- Field: `name`, `account_type` (`bank`, `cash`, `ewallet`, `savings`, `investment`, `deposit`, `credit_card`, `other`, atau custom), `institution_name` (bebas isi + opsional autocomplete), `initial_balance`, `initial_balance_date`, `currency` (default IDR), `icon`, `color`, `notes`, `include_in_net_worth` (boolean), `is_archived` (boolean), `sort_order`.
- **Aturan Saldo & Net Worth:**
  - Saldo rekening = `initial_balance` + total `income` + total `transfer_in` - total `expense` - total `transfer_out` + total `adjustment`.
  - Akun kewajiban (`credit_card` / `liability`) dihitung sebagai kewajiban (`liabilities`), bukan aset positif.
  - `Net Worth` = `Total Assets` (rekening non-kewajiban dengan `include_in_net_worth = true`) - `Total Liabilities`.
- **Archive vs Delete:**
  - Rekening yang memiliki transaksi **diarsipkan** (`is_archived = true`), tidak muncul pada dropdown transaksi baru, namun riwayat transaksinya tetap tampil dan dapat di-restore.
- **Backward Compatibility Legacy Accounts:**
  - Rekening lama yang hanya tercatat sebagai teks di `transactions.account` (mis. `BCA`, `SeaBank`, `Bibit`, `E-Wallet`, `Tunai`) otomatis dipetakan/dimigrasikan secara aman oleh @back-dev ke tabel `accounts` milik user saat onboarding/migrasi.

### FR-03: Transactions & Ledger Integrity
- Tipe: `income` (+ saldo), `expense` (- saldo), `transfer` (- sumber, + tujuan, netral terhadap income/expense analytics).
- Edit dan Hapus transaksi (dengan dialog konfirmasi aman) memperbarui dampak saldo secara konsisten.
- Pencegahan double submit (idempotency guard / button loading lock).

### FR-04: Catat Instan (1-Tap)
- Preset transaksi cepat (default + user-customizable presets) dengan pemilihan rekening dinamis aktif, konfirmasi ringkas, dan feedback sukses.

### FR-05: Budget, Goals, Gift Planner, Bills & Reminders
- **Budget:** Dihitung real-time dari transaksi `expense` pada periode bulan dan kategori terkait. Peringatan visual pada >= 80% (Warning) dan >= 100% (Over Budget).
- **Goals:** Penambahan tabungan (`deposit`) dan penarikan (`withdraw`) memotong/menambah saldo rekening terkait secara konsisten tanpa double counting, serta mencatat riwayat kontribusi.
- **Gift Planner:** Rencana hadiah dengan countdown tanggal acara, status (`Belum Dibeli` / `Sudah Dibeli`), dan opsi catat ke transaksi.
- **Reminder & Bills:** Tagihan sekali bayar maupun cicilan bertenor; pembayaran memilih rekening sumber, memperbarui progres cicilan, memotong saldo rekening, dan mencegah pembayaran ganda.

### FR-06: Analytics, Archive, Arta Insight & Settings
- **Analytics:** Income vs Expense, Cashflow trend, Spending breakdown, Savings rate, Account analytics, filter periode (Harian/Mingguan/Bulanan/Tahunan).
- **Archive:** Rekap periode bulanan dengan drilldown transaksi tanpa duplikasi data.
- **Arta Insight:** Rule-based financial advisor (daily spending allowance, budget warnings, savings rate health, anomali pengeluaran).
- **Settings:** Light/Dark Mode, Privacy Mode (sembunyikan nominal saldo), Export CSV, Backup/Restore JSON tervalidasi, Custom Categories, Logout.

## 4. Non-Functional Requirements
- **Keamanan:** RLS aktif per `user_id` di semua tabel; zero `service_role` key di frontend; zero hardcoded credentials.
- **Responsivitas:** Ergonomis pada 320px–1920px tanpa horizontal overflow, minimal touch target 44x44px, font input >= 16px di mobile.
- **Numeric Precision:** Format Rupiah (`Intl.NumberFormat('id-ID')`), tabular numerals (`tabular-nums`), tidak ada `NaN` atau `undefined`.
