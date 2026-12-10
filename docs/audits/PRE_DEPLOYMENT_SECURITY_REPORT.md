# PRE-DEPLOYMENT SECURITY & READINESS REPORT (T8.5–T8.7) — ARTA V2

**Tanggal Audit:** 2026-12-02  
**Auditor:** `@back-dev` (Supabase MCP `read_only=true`)  
**Target Project:** `tcmngkjrgkmtvdnyydqc` (`https://tcmngkjrgkmtvdnyydqc.supabase.co`)  
**Status Akhir:** **READY WITH CONDITIONS** *(Update Pasca-Remediasi `20261202170007`: CRITICAL RLS blockers pada `public.transactions` & `public.budgets` telah ditutup — lihat `docs/audits/SECURITY_REMEDIATION_REPORT.md`).*

---

## 1. Ringkasan Temuan Keamanan (T8.5)

| ID | Tabel / Area | Temuan Aktual | Tingkat Risiko | Dampak Nyata | Status |
|---|---|---|---|---|---|
| **SEC-01** | `public.transactions` | Terdapat 4 policy permisif warisan V1 (`Allow public select/insert/update/delete` pada `roles: {public}`, `qual: true`). Karena policy permisif di-OR-kan, policy ini mengabaikan `"Users manage own transactions"`. | **CRITICAL** | **Terbukti live:** Request `anon` tanpa login mengembalikan seluruh `13` baris transaksi; User B (`arta_sec_audit_...`) dapat membaca transaksi pengguna lain dan berpotensi mengubah/menghapusnya. | **BLOCKER — SQL Remediation Siap** |
| **SEC-02** | `public.budgets` | Terdapat 5 policy permisif warisan V1 (`Allow public select budgets` pada `{anon}`, serta `Anyone can read/insert/update/delete budgets` pada `{public}`, `qual: true`). | **CRITICAL** | Setiap data budget yang dibuat oleh pengguna mana pun dapat dibaca, diubah, atau dihapus oleh pihak anonim maupun pengguna lain. | **BLOCKER — SQL Remediation Siap** |
| **SEC-03** | Supabase Auth | `auth_leaked_password_protection` dalam kondisi disabled (terdeteksi `get_advisors`). | **MEDIUM** | Pengguna dapat mendaftar dengan password yang pernah bocor di HaveIBeenPwned. | **ADVISORY (Aktifkan di Dashboard Auth)** |
| **SEC-04** | `public.bot_users` | RLS aktif (`rowsecurity = true`) dengan `0` policy (`rls_enabled_no_policy` — `INFO`). Memiliki `2` baris (`wa_number`, `user_id`, `name`, `created_at`). | **INFORMATIONAL** | **Aman (Default-Deny):** Request `anon` dan `User B` mengembalikan `0` baris. Integrasi bot WhatsApp eksternal menggunakan `service_role` (bypass RLS) sehingga tidak terdampak dan tabel tidak boleh dihapus. | **SAFE — NO ACTION REQUIRED** |
| **SEC-05** | `public.accounts`, `goals`, `gift_tracker`, `payment_reminders` | Seluruh tabel memiliki `rowsecurity = true` dan hanya 1 policy `auth.uid() = user_id` (`{authenticated}` / owner check). | **PASS** | Pengujian `anon` dan `User B` mengembalikan `0` baris pada seluruh tabel tersebut. | **VERIFIED SAFE** |
| **SEC-06** | Functions & RPC | Hanya 1 fungsi di `public`: `rename_user_account(uuid, text)` (`SECURITY INVOKER`, `search_path = pg_catalog, public`, grant ke `authenticated` saja). | **PASS** | Tidak ada `SECURITY DEFINER` berisiko atau privilege escalation. | **VERIFIED SAFE** |
| **SEC-07** | Frontend Hygiene | Tidak ada `service_role` key atau kredensial uji di `src/`. `.gitignore` mengecualikan `.env`, `.env.local`, `dist`, `node_modules`. | **PASS** | Kredensial aman. | **VERIFIED SAFE** |

---

## 2. Rencana Remediasi & Rollback (`supabase/migrations/20261202_security_rls_remediation.sql`)
- **Tindakan:** Menghapus 4 policy publik pada `public.transactions` dan 5 policy publik pada `public.budgets`, serta mempertahankan policy pemilik `((select auth.uid()) = user_id)` untuk role `authenticated`.
- **Kompatibilitas V1 & Bot:** Website V1 menggunakan `supabase.auth.signInWithPassword` (`authenticated`), sehingga tetap berjalan normal; bot WhatsApp yang memakai `service_role` tidak terpengaruh oleh RLS.
- **Rollback:** Jika terjadi kendala tak terduga, policy dapat dipulihkan dari snapshot `arta_pre_migration_backup.json` (`policies`).
- **Status Eksekusi:** **DITAHAN** menunggu persetujuan eksplisit pengguna sebelum mengaktifkan kembali akses write Supabase MCP.

---

## 3. Verifikasi Backup & Recovery (T8.6)
- **File:** `[LOCAL_BACKUP_DIR]/arta_pre_migration_backup.json`
- **Status:** Tersedia (`26.676 bytes`), SHA-256 terverifikasi identik: `2af45839800ccfc75c9768b803b5c24a1d287925fbb35df333630422139328d9`.
- **Cakupan:** Snapshot logis JSON berisi `columns`, `policies`, `constraints`, `functions`, `triggers`, dan baris data awal pada 5 tabel V1 (`transactions`, `budgets`, `goals`, `gift_tracker`, `payment_reminders`).
- **Keterbatasan:** Snapshot JSON ini **bukan** full physical database backup (`pg_dump` / Supabase PITR) dan **tidak** mencakup tabel `auth.users`, `public.bot_users`, maupun baris transaksi baru pasca-snapshot.
- **Rekomendasi Resmi:** Aktifkan/verifikasi **Supabase Daily Backups / Point-in-Time Recovery (PITR)** di Supabase Dashboard sebelum menjalankan perubahan produksi lanjutan atau deployment.

---

## 4. Pre-Deployment Readiness Audit (T8.7)
- **Build & Tests:**
  - `npm run build` (`tsc && vite build`): **PASS** (0 errors).
  - `npx vitest run`: **4 test files, 20/20 tests PASSED**.
  - Headed Chrome check (`http://localhost:4173/`): `Cloud Sync: True`, `overflowX: False`, `Errors: []`.
- **Vercel & GitHub Readiness:**
  - **Git / GitHub:** Workspace lokal `arta-finance-rebuild` **belum diinisialisasi sebagai Git repository** (`.git` tidak ada) dan GitHub MCP dinonaktifkan.
  - **Vercel CLI:** Tidak terpasang di lingkungan lokal (`no vercel cli`).
  - **Routing & Env:** Aplikasi menggunakan state-based navigation (`currentView`) tanpa subpath routing sehingga aman di Vercel, dan memerlukan `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` pada Environment Variables project Vercel existing (`https://pencatatan-keuangan-phi.vercel.app/`).
- **Deployment Strategy:** Lihat `docs/internal/DEPLOYMENT_PLAN.md` dan `docs/internal/DEPLOYMENT_ROLLBACK_PLAN.md`.
