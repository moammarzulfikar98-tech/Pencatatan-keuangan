# CRITICAL SECURITY REMEDIATION REPORT (T8.8–T8.10) — ARTA V2

**Tanggal:** 2026-12-02  
**Executor:** `@back-dev`  
**Target Project:** `tcmngkjrgkmtvdnyydqc` (`https://tcmngkjrgkmtvdnyydqc.supabase.co`)  
**Status Akhir:** **READY WITH CONDITIONS** *(Seluruh CRITICAL RLS blockers pada `public.transactions` dan `public.budgets` telah ditutup dan terverifikasi).*

---

## 1. Migration Aktual yang Dijalankan (`T8.8`)
- **File:** `supabase/migrations/20261202_security_rls_remediation.sql`
- **Migration Version (`supabase_migrations`):** `20261202170007` (`20261202_security_rls_remediation`)
- **Pre-Remediation Snapshot:** Tersimpan di `[LOCAL_BACKUP_DIR]/arta_pre_remediation_snapshot.json` (SHA-256: `232d4328899486eeecedaaec9b4d841905b8b195a0111bf998ddd62afde77d60`).

### Perbandingan Policies Sebelum vs Sesudah
| Tabel | Sebelum Remediasi | Sesudah Remediasi |
|---|---|---|
| `public.transactions` | 5 policies: 4 policy permisif `{public}` (`Allow public select/insert/update/delete` dengan `qual: true`) + `"Users manage own transactions"` | **1 policy:** `"Users manage own transactions"` (`PERMISSIVE`, `FOR ALL TO authenticated`, `USING ((select auth.uid()) = user_id)`, `WITH CHECK ((select auth.uid()) = user_id)`) |
| `public.budgets` | 6 policies: `"Allow public select budgets"` (`{anon}`), 4 policy `"Anyone can ..."` (`{public}`, `qual: true`) + `"Users manage own budgets"` | **1 policy:** `"Users manage own budgets"` (`PERMISSIVE`, `FOR ALL TO authenticated`, `USING ((select auth.uid()) = user_id)`, `WITH CHECK ((select auth.uid()) = user_id)`) |

---

## 2. Hasil Verifikasi Keamanan Live (`T8.9`)

| Skenario Uji | `public.transactions` | `public.budgets` | Status |
|---|---|---|---|
| **Anonymous `SELECT`** | `0 rows` | `0 rows` | **PASS** |
| **Anonymous `INSERT`** | Ditolak (`42501`) | Ditolak (`42501`) | **PASS** |
| **Anonymous `UPDATE` / `DELETE`** | `0 affected` | `0 affected` | **PASS** |
| **User A CRUD miliknya sendiri** | INSERT/SELECT/UPDATE/DELETE berhasil | INSERT/UPDATE/DELETE berhasil | **PASS** |
| **User B `SELECT` data User A** | `0 rows` | `0 rows` | **PASS** |
| **User B `UPDATE` / `DELETE` data User A** | `0 affected` | `0 affected` | **PASS** |
| **User B `INSERT` spoofing `user_id` User A** | Ditolak (`42501`) | Ditolak (`42501`) | **PASS** |
| **User A transfer ownership (`UPDATE user_id = uidB`)** | Ditolak (`42501`) | Ditolak (`42501`) | **PASS** |

---

## 3. Kompatibilitas Aplikasi & Bot WhatsApp
- **Website Production V1 (`https://pencatatan-keuangan-phi.vercel.app/`):** Terverifikasi langsung di Chrome (headed mode) — login akun eksisting (`[REDACTED_USER_EMAIL]`) berhasil memuat saldo (`[REDACTED_BALANCE]`), arus kas, dan rekening tanpa kendala.
- **Arta V2 (`http://localhost:4173/`):** Terverifikasi langsung di Chrome — login, `Cloud Sync`, dan data eksisting berjalan normal.
- **Integrasi WhatsApp Bot (`public.bot_users`):** Tabel `public.bot_users` tidak diubah (`rowsecurity = true`, `0` policy = default-deny untuk `anon`/`authenticated`). Bot eksternal umumnya menggunakan `service_role` (bypass RLS); *karena source code bot eksternal tidak berada dalam workspace ini, verifikasi menyeluruh pada runtime bot di luar repo tidak dapat dilakukan secara langsung.*

---

## 4. Security Incident Assessment & Auth Advisory
- **Log Investigation (`query_logs`):** Pemeriksaan terhadap `edge_logs` dan `postgres_logs` melalui Supabase MCP `query_logs` mengembalikan bahwa tabel log mentah tidak terekspos (`Backend error` / `Table does not exist` pada scope proyek saat ini).
- **Keterbatasan:** Karena log historis akses REST anonim tidak tersedia melalui antarmuka MCP ini, **tidak dapat dipastikan apakah pernah terjadi pembacaan anonim historis sebelum remediasi 2026-12-02**. Namun seluruh celah telah ditutup permanen per `20261202170007`.
- **Auth Advisory (`auth_leaked_password_protection`):** Fitur pencegahan password bocor (HaveIBeenPwned) tersedia pada konfigurasi Auth Supabase Dashboard (Authentication → Sign In / Security) tanpa memutus sesi pengguna eksisting, namun dapat memblokir reset/pendaftaran password lemah di masa depan. Disarankan diaktifkan melalui Supabase Dashboard.

---

## 5. Final Security Advisors, Build & Tests (`T8.10`)
- **`get_advisors` (Security):** Tidak ada temuan `CRITICAL`/`HIGH`. Tersisa 1 `INFO` (`public.bot_users` `rls_enabled_no_policy` — disengaja/aman) dan 1 `WARN` (`auth_leaked_password_protection` disabled).
- **`get_advisors` (Performance):** 9 peringatan `multiple_permissive_policies` pada `transactions` & `budgets` telah **hilang 100%**.
- **`npm run build` (`tsc && vite build`):** **PASS** (0 errors, 2.07s).
- **`npx vitest run`:** **5 test files, 22/22 tests PASSED** (termasuk `src/services/rlsSecurity.test.ts`).
- **Supabase MCP Config:** Dikembalikan ke `https://mcp.supabase.com/mcp?read_only=true` (`23` tools aktif).

---

## 6. Status Akhir & Syarat Cutover Vercel (`READY WITH CONDITIONS`)
1. Seluruh **CRITICAL database security blockers** sudah ditutup.
2. **Syarat sebelum `vercel --prod`:**
   - Aktifkan `Leaked Password Protection` di Supabase Auth Dashboard.
   - Verifikasi ketersediaan Supabase Daily Backups / PITR di Dashboard.
   - Tautkan repo Git / Vercel CLI ke project existing `pencatatan-keuangan-phi` dan set `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`.
