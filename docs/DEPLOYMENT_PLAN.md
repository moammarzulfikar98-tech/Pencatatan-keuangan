# DEPLOYMENT PLAN — ARTA V2 (`https://pencatatan-keuangan-phi.vercel.app/`)

**Target URL:** `https://pencatatan-keuangan-phi.vercel.app/`  
**Prinsip Utama:** Mengganti aplikasi V1 pada project Vercel **existing** (tanpa membuat project Vercel baru) setelah blocker keamanan database diselesaikan.

---

## 1. Prasyarat Wajib Sebelum Deployment (Blocking Gates)
1. **Jalankan SQL Security Remediation:** Setujui dan terapkan `supabase/migrations/20261202_security_rls_remediation.sql` pada Supabase `tcmngkjrgkmtvdnyydqc` untuk menutup celah akses publik pada `public.transactions` dan `public.budgets`.
2. **Aktifkan Leaked Password Protection:** Aktifkan pada Supabase Dashboard → Authentication → Providers/Security.
3. **Verifikasi Backup Resmi:** Pastikan Daily Backup / Snapshot Supabase tersedia di Dashboard sebelum cutover.

---

## 2. Konfigurasi Project Vercel Existing
1. **Environment Variables (Production & Preview):**
   - `VITE_SUPABASE_URL` = `https://tcmngkjrgkmtvdnyydqc.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = *(publishable/anon key project Arta)*
2. **Build Settings:**
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
3. **Supabase Auth Redirect URLs:**
   - Pastikan `https://pencatatan-keuangan-phi.vercel.app/` dan `https://pencatatan-keuangan-phi.vercel.app/**` terdaftar di Supabase Dashboard → Authentication → URL Configuration.

---

## 3. Metode Deployment (Pilih Salah Satu Setelah Persetujuan)
- **Opsi A — GitHub Repository Push (Direkomendasikan):**
  1. Inisialisasi Git di workspace `arta-finance-rebuild` (atau arahkan ke repository GitHub yang terhubung ke project Vercel existing `pencatatan-keuangan-phi`).
  2. Pastikan `.env` tidak ikut ter-commit (terlindungi `.gitignore`).
  3. Push ke branch production (mis. `main`) → Vercel otomatis membangun `dist/` dan men-deploy ke `https://pencatatan-keuangan-phi.vercel.app/`.
- **Opsi B — Vercel CLI Direct Deploy:**
  1. Jalankan `npx vercel link` dan tautkan ke project Vercel existing (`pencatatan-keuangan-phi`).
  2. Jalankan `npx vercel --prod` setelah `npm run build` dan `npx vitest run` lulus.

---

## 4. Verifikasi Pasca-Deployment
1. Buka `https://pencatatan-keuangan-phi.vercel.app/` di browser.
2. Login dengan akun eksisting → pastikan seluruh data V1 (transaksi, goal, budget, reminder, gift, rekening `BCA`) tampil utuh dengan `Cloud Sync (Supabase)` aktif.
3. Verifikasi `anon` request ke `public.transactions` dan `public.budgets` mengembalikan `0` baris.
