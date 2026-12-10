# VERCEL PREVIEW DEPLOYMENT & READINESS REPORT (T9.1–T9.7) — ARTA V2

**Tanggal:** 2026-12-03  
**Executor:** `@back-dev`  
**Vercel Project:** `catatankeunganammar/pencatatan-keuangan` (`prj_cDUcSLSYk7UcxRhm4zGdBzwIbGCE`)  
**Production Domain (V1 Untouched):** `https://pencatatan-keuangan-phi.vercel.app/` (`dpl_HRu7aWnggyQPBYrSc35mpFn5Y7XY`)  
**Preview Deployment URL (Arta V2):** `https://pencatatan-keuangan-91dr3p8ww-catatankeunganammar.vercel.app` (`dpl_4jBiTs4Ds4vnZ7mBFFwgZMcqsy9z`)  
**Status Akhir:** **READY WITH CONDITIONS** *(Preview Deployment aktif & terproteksi; siap untuk Production Cutover setelah Anda meninjau Preview URL dan menyetujui `vercel --prod`).*

---

## 1. T9.1 — Auth Security (`Leaked Password Protection`)
- **Status Plan Supabase (`tcmngkjrgkmtvdnyydqc`):** Organisasi `moammarzulfikar98-tech's Org` berjalan pada **`plan: "free"` (`tier_free`)**.
- **Temuan Resmi:** Berdasarkan dokumentasi resmi Supabase, fitur *Leaked Password Protection* (HaveIBeenPwned) hanya tersedia pada **Supabase Pro Plan ke atas**. Fitur ini belum dapat diaktifkan pada paket Free tanpa upgrade berbayar (tidak dilakukan sesuai instruksi).

---

## 2. T9.2 — Official Database Backup
- **Supabase Daily Backups & PITR:** Tidak termasuk pada **Free Plan** (memerlukan Pro Plan+).
- **Logical Backup Resmi (Terbaru Pasca-Remediasi `20261202170007`):**
  - Disimpan aman di luar repo: `[LOCAL_BACKUP_DIR]/arta_post_remediation_logical_backup.json` (`31.773 bytes`, SHA-256: `b0154aa0d9041ebd131bad7c621beb6957de60a5fc288d01c12c16fd4eb47c2b`).
  - Mencakup seluruh 7 tabel (`accounts`, `transactions`, `budgets`, `goals`, `gift_tracker`, `payment_reminders`, `bot_users`), schema, constraints, indexes, RLS policies, dan functions.

---

## 3. T9.3 & T9.4 — Vercel Linking & Environment Configuration
- **Akun Vercel CLI:** `moammarzulfikar98-3100` (via `npx vercel login`).
- **Project Linked:** `catatankeunganammar/pencatatan-keuangan` (menggunakan project existing, **tanpa membuat project baru**).
- **Environment Variables (`vercel env ls`):** `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` telah ditambahkan ke environment **Preview** dan **Production** (nilai secret tidak ditampilkan dalam laporan).
- **Konfigurasi Build & SPA Routing (`vercel.json`):** Framework `vite`, Build Command `npm run build`, Output `dist`, SPA rewrite `/(.*) -> /index.html`.
- **Hygiene (`.gitignore` & `.vercelignore`):** `.env`, `.env.local`, `.vercel`, `dist`, `node_modules`, `*backup*.json`, dan folder screenshot QA dikecualikan.

---

## 4. T9.5 & T9.6 — Vercel Preview Deployment & Verifikasi
- **Preview Deployment ID:** `dpl_4jBiTs4Ds4vnZ7mBFFwgZMcqsy9z` (`target: null`, `environment: preview`).
- **Preview URL:** `https://pencatatan-keuangan-91dr3p8ww-catatankeunganammar.vercel.app`
- **Deployment Protection:** Aktif (`vercel_authentication`) sehingga hanya pemilik akun Vercel yang dapat mengakses preview secara langsung di browser.
- **Verifikasi HTTP & Konten (`vercel curl`):** Mengembalikan `HTTP/1.1 200 OK` dengan `<title>Arta. — Personal Wealth & Cash Flow</title>`.
- **Verifikasi Website Production V1:** `https://pencatatan-keuangan-phi.vercel.app/` tetap melayani `<title>Catatan Keuangan — Editorial Mobile Neo-Banking</title>` (100% utuh).
- **Verifikasi Fungsional & Responsif Build Produksi (`http://localhost:4173/`, Headed Chrome):**
  - Login/Registrasi terisolasi, `Ikhtisar`, `Mutasi`, `Portofolio` (`Cloud Sync` aktif), `overflowX: False` pada Desktop (`1280×800`) dan Mobile (`375×812`), `0` console/network errors.
- **Build & Automated Tests:**
  - `npm run build` (`tsc && vite build`): **PASS** (0 errors, 1.64s).
  - `npx vitest run`: **5 test files, 22/22 tests PASSED**.

---

## 5. T9.7 — Production Rollback Readiness & Blockers
- **Active Production V1 Deployment (Rollback Target):** `dpl_HRu7aWnggyQPBYrSc35mpFn5Y7XY` (`https://pencatatan-keuangan-54c57pgrk-catatankeunganammar.vercel.app`).
- **Rollback Mechanism:** Instan melalui Vercel Dashboard (*Promote to Production* pada `dpl_HRu7aWnggyQPBYrSc35mpFn5Y7XY`) atau `vercel rollback` tanpa mengembalikan policy RLS lama dan tanpa memutus kompatibilitas skema database.
- **Remaining Conditions / Advisories (Non-Blocking untuk Free Plan):**
  1. `auth_leaked_password_protection` & `Daily Backups/PITR` hanya tersedia bila suatu saat upgrade ke Supabase Pro Plan.
  2. Akun Vercel menampilkan rekomendasi opsional mengaktifkan 2FA di `https://vercel.com/account/settings/authentication?setup=authenticator`.
  3. **Production Cutover (`vercel --prod`)** menunggu peninjauan Anda pada Preview URL di atas dan persetujuan eksplisit.
