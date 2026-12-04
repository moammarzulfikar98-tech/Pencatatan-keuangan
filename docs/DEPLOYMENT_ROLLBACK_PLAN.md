# DEPLOYMENT ROLLBACK PLAN — ARTA V2

Jika setelah deployment ke `https://pencatatan-keuangan-phi.vercel.app/` ditemukan regresi kritikal pada aplikasi V2:

---

## 1. Rollback Frontend (Vercel — < 1 Menit)
1. Buka **Vercel Dashboard** → Project `pencatatan-keuangan` (`catatankeunganammar`) → tab **Deployments**.
2. Pilih deployment V1 terakhir yang stabil sebelum cutover V2: **`dpl_HRu7aWnggyQPBYrSc35mpFn5Y7XY`** (`https://pencatatan-keuangan-54c57pgrk-catatankeunganammar.vercel.app`).
3. Klik menu (`...`) → **Promote to Production** (atau `Instant Rollback`).
4. URL `https://pencatatan-keuangan-phi.vercel.app/` langsung kembali melayani Arta V1 tanpa downtime.

---

## 2. Kompatibilitas Database saat Rollback Frontend
- **Tidak perlu rollback tabel `public.accounts`:** Arta V1 tidak membaca `public.accounts`, sehingga keberadaan tabel tersebut tidak mengganggu V1 sama sekali.
- **Data transaksi baru dari V2 tetap terbaca di V1:** Karena V2 menulis `transactions.account` sebagai nama rekening (`text`) yang sama dengan format V1, seluruh transaksi yang sempat dicatat di V2 tetap aman dan tampil di V1.

---

## 3. Rollback Security Policy (Hanya Jika Dibutuhkan)
- Tidak disarankan mengembalikan policy publik (`qual: true`) pada `transactions` atau `budgets`.
- Apabila ada layanan lama yang ternyata membutuhkan penyesuaian policy, gunakan policy terautentikasi yang spesifik tanpa membuka akses `anon` global.
