# SUPABASE PRODUCTION MIGRATION & INTEGRATION REPORT — ARTA V2

**Tanggal:** 2026-11-29  
**Executor:** `@back-dev`  
**Target Project:** `https://tcmngkjrgkmtvdnyydqc.supabase.co` (`project_ref=tcmngkjrgkmtvdnyydqc`)  
**Status Akhir:** **PRODUCTION READY — CLOUD SYNC ACTIVE (`accountPersistenceMode = 'supabase'`)**

---

## 1. Migration yang Dijalankan
- **File:** `supabase/migrations/20261128_create_accounts_table.sql`
- **Recorded Version (`supabase_migrations`):** `20261129112758` (`20261128_create_accounts_table`)
- **Objek Database yang Dibuat:**
  1. Tabel `public.accounts` (`UUID` PK, `user_id` FK ke `auth.users(id) ON DELETE CASCADE`, `UNIQUE(user_id, name)`, kolom `account_type`, `custom_type_label`, `institution_name`, `initial_balance`, `initial_balance_date`, `currency`, `icon`, `color`, `notes`, `include_in_net_worth`, `is_liability`, `is_archived`, `sort_order`, `created_at`, `updated_at`).
  2. Index `idx_accounts_user_id` & `idx_accounts_sort_order`.
  3. Row Level Security (`ENABLE ROW LEVEL SECURITY`) + Policy `"Users can manage their own accounts"` (`FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)`).
  4. Function atomik `public.rename_user_account(p_account_id UUID, p_new_name TEXT)` (`SECURITY INVOKER`, `SET search_path = pg_catalog, public`, grant ke `authenticated` saja) untuk cascade rename ke `transactions.account` dan `goals.account`.

---

## 2. Backup & Rollback Status
- **Pre-Migration Backup:** Logical snapshot lengkap seluruh schema, policies, constraints, dan data eksisting (`transactions`, `budgets`, `goals`, `gift_tracker`, `payment_reminders`) diekspor ke `[LOCAL_BACKUP_DIR]/arta_pre_migration_backup.json` dengan checksum SHA-256 `2af45839800ccfc75c9768b803b5c24a1d287925fbb35df333630422139328d9`.
- **Rollback Plan:** Tersedia dan tervalidasi di `docs/database/ROLLBACK_PLAN.md` (`DROP FUNCTION`, `DROP POLICY`, `DROP TABLE public.accounts CASCADE`) tanpa memengaruhi tabel V1 mana pun.

---

## 3. Schema Sebelum & Sesudah
- **Sebelum Migrasi:** 6 tabel (`transactions`, `budgets`, `goals`, `gift_tracker`, `payment_reminders`, `bot_users`).
- **Sesudah Migrasi:** 7 tabel (ditambah `public.accounts` dengan RLS aktif) + 1 function (`public.rename_user_account`).
- **Kompatibilitas V1:** Website lama (`https://pencatatan-keuangan-phi.vercel.app/`) tetap beroperasi normal 100% karena tidak ada kolom tabel V1 yang diubah atau dihapus.

---

## 4. Existing Data Reconciliation & Repository Refactor
- **Rekonsiliasi Akun Existing:** Akun pengguna existing (`[REDACTED_USER_ID]`) yang memiliki riwayat transaksi & goal pada rekening `BCA` telah direkonsiliasi secara idempoten ke `public.accounts` (UUID `[REDACTED_ACCOUNT_UUID]`).
- **Tidak Memaksakan Default Accounts:** `src/services/accountRepository.ts` diperbarui agar tidak lagi memaksakan 5 rekening hardcoded (`BCA`, `SeaBank`, `Bibit`, `E-Wallet`, `Tunai`) kepada pengguna baru. Pengguna baru memulai dengan daftar rekening kosong dan bebas membuat rekening kustom sendiri.
- **Idempotent Cloud Reconciliation:** `accountRepository.getAccounts()` otomatis menyinkronkan rekening lokal custom atau referensi rekening lama ke `public.accounts` menggunakan `upsert(..., { onConflict: 'user_id,name', ignoreDuplicates: true })`, dan menetapkan `accountPersistenceMode = 'supabase'` berdasarkan hasil query aktual.

---

## 5. Security & RLS Verification (T8.1)
| Uji Keamanan | Hasil Aktual |
|---|---|
| Anon `SELECT` ke `public.accounts` | **PASS** (`0 rows`) |
| Anon `INSERT` ke `public.accounts` | **PASS** (Ditolak PostgreSQL `42501: new row violates row-level security policy`) |
| User B `SELECT` akun User A | **PASS** (`0 rows`) |
| User B `UPDATE` akun User A | **PASS** (Diblokir RLS, `0 rows`) |
| User B `DELETE` akun User A | **PASS** (Diblokir RLS, `0 rows`) |
| User B memanggil `rename_user_account(User_A_account_id)` | **PASS** (Ditolak: `Account not found` via `SECURITY INVOKER`) |
| `service_role` key di frontend | **PASS** (Tidak ada; hanya `VITE_SUPABASE_ANON_KEY`) |

---

## 6. Cross-Device Synchronization & Financial Integrity (T8.2 & T8.3)
Pengujian end-to-end dijalankan menggunakan akun uji terisolasi (seluruh data uji dibersihkan kembali setelah selesai; data pengguna asli tidak tersentuh):
1. **Device A** membuat 2 rekening custom (`Mandiri QA` saldo awal `Rp 5.000.000`, `GoPay QA` saldo awal `Rp 0`).
2. **Device B** (sesi terpisah) login dan langsung menerima kedua rekening tersebut dari Supabase.
3. **Device A** mencatat pemasukan `Rp 2.000.000`, pengeluaran `Rp 150.000`, dan transfer antar rekening `Rp 500.000`.
4. **Device B** mengubah nama `GoPay QA` $\rightarrow$ `GoPay Utama` via `rename_user_account` RPC dan mengarsipkan `GoPay Utama`.
5. **Re-login (Device C)** memverifikasi konsistensi penuh: `Mandiri QA = Rp 6.350.000`, `GoPay Utama = Rp 500.000` (`is_archived = true`), serta seluruh referensi transaksi otomatis diperbarui ke `GoPay Utama`.
6. **UI Browser Verification (`http://localhost:5174/`):** Login akun eksisting di Chrome menampilkan `BCA` dengan status aktif `Cloud Sync`.

---

## 7. Build & Automated Tests
- `npm run build` (`tsc && vite build`): **PASS** (0 errors, 1.91s).
- `npx vitest run`: **4 test files, 20/20 tests PASSED (100% green)** — mencakup validasi Zod schemas, ledger balance & net worth engine, `buildSixMonthSeries`, multi-tenant isolation, cascade rename, delete guard, dan cloud reconciliation idempotency.

---

## 8. Known Limitations & Advisory Notes
1. **Security Advisor Temuan Eksisting (Di Luar Scope Migrasi `accounts`):**
   - `public.bot_users` memiliki RLS aktif namun belum memiliki policy.
   - `public.budgets` pada skema lama memiliki policy `Allow public select budgets` (`roles: {anon}`) dan `Anyone can ...` (`roles: {public}`). Disarankan pengetatan policy `budgets` (`auth.uid() = user_id`) setelah diverifikasi tidak memengaruhi integrasi bot eksternal.
   - `auth_leaked_password_protection` pada Auth settings masih disabled (rekomendasi aktifkan di Supabase Dashboard).
2. **MCP Config Restored:** Konfigurasi Supabase MCP pada profil `back-dev` telah dikembalikan ke mode `read_only=true` dan terverifikasi terhubung kembali (`22` tools).
