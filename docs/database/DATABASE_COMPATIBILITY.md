# DATABASE COMPATIBILITY REPORT — ARTA V2

## 1. Prinsip Kompatibilitas V1 $\leftrightarrow$ V2
Arta V2 dirancang agar **100% kompatibel** dengan akun pengguna, transaksi, budget, goal, gift, dan reminder yang sudah ada di aplikasi V1 (`pencatatan-keuangan-phi.vercel.app`) tanpa mengubah skema kolom eksisting yang merusak V1.

---

## 2. Pemetaan Kompatibilitas Entitas

| Entitas | Strategi Kompatibilitas |
|---|---|
| **Auth Users** | Menggunakan `auth.users` dan `supabase.auth` yang sama. User lama dapat langsung login tanpa registrasi ulang. |
| **Transactions** | Tetap membaca dan menulis `transactions.account` sebagai `text` (nama rekening). Transaksi V1 otomatis terhubung ke rekening V2 berdasarkan nama rekening. |
| **Transfer** | Tetap menyimpan pasangan transaksi `expense` + `income` dengan `category = 'Transfer'` agar total cashflow dan saldo di V1 maupun V2 tetap akurat. |
| **Budgets** | Membaca `category`, `budget_limit`, dan `period` (`YYYY-MM`) yang sama. Kategori non-standar (misal hasil input bebas di V1) tetap dirender dengan aman tanpa error. |
| **Goals** | Membaca `saved_amount`, `target_amount`, dan `account` yang sama. Setoran dan pencairan goal tetap membuat entri transaksi `Tabungan` pada rekening terkait. |
| **Gift Tracker** | Membaca kolom `gift_name`, `amount`, `event_date`, `status` persis seperti V1. |
| **Payment Reminders** | Membaca `total_amount`, `paid_amount`, `monthly_amount`, `tenor_bulan`, `is_recurring`, `due_date`. |

---

## 3. Strategi Transisi Dynamic Accounts (Dual-Mode Adapter)
Karena tabel `public.accounts` belum tersedia di database production sebelum migrasi disetujui:
1. **Discovery Otomatis Rekening Lama:** Saat user login dan belum memiliki baris di tabel `accounts`, Data Access Layer memindai `transactions.account` dan `goals.account` milik user tersebut untuk merekonstruksi rekening aktif secara dinamis.
2. **Adaptive Persistence:**
   - **Jika `public.accounts` sudah dimigrasi di Supabase:** Seluruh operasi CRUD rekening langsung tersimpan di Supabase tabel `accounts` dengan RLS per `user_id`.
   - **Jika `public.accounts` belum ada (Fallback Safe Mode):** Metadata rekening custom (jenis, warna, ikon, saldo awal, status arsip) disimpan sementara pada `localStorage` terisolasi per `user_id` (`arta_v2_accounts_<userId>`), sementara transaksi tetap tersimpan langsung ke Supabase `transactions`. Saat migrasi SQL dijalankan nanti, data lokal otomatis tersinkronisasi ke tabel `accounts`.
3. **Perlindungan Data saat Archive/Delete Rekening:**
   - Rekening yang memiliki riwayat transaksi **tidak boleh dihapus permanen**; sistem mengarahkan ke aksi **Archive** (`is_archived = true`).
   - Rekening yang diarsipkan tetap muncul pada filter riwayat dan kalkulasi saldo historis, namun disembunyikan dari pilihan dropdown transaksi baru.
