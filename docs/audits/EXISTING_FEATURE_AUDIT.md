# EXISTING FEATURE AUDIT — ARTA V1

**Audit Target:** `https://pencatatan-keuangan-phi.vercel.app/`  
**Method:** Visible Browser Automation (Chrome Headed Mode), Read-Only DOM & Script Inspection  
**Database Engine:** Supabase (`@supabase/supabase-js@2`)  
**Tech Stack Lama:** Vanilla JS, Tailwind CDN, Lucide CDN, Chart.js CDN

---

## 1. Authentication & Session
- **Login / Register:** Form email & password dengan toggle antara mode `Masuk` dan `Daftar`.
- **Session Persistence:** Dikelola oleh Supabase Auth (`currentUser`).
- **Logout:** Tombol `Keluar` di tab Pengaturan.
- **Kekurangan:** Tidak ada proteksi rute granular di URL (Single-page DOM toggle via class `.active`), tidak ada forgot-password/reset UI, tidak ada validasi password strength real-time.

## 2. Navigasi & Struktur Halaman
- **Desktop/Tablet Nav:** Pill/tab bar horisontal (Beranda, Riwayat, Analitik, Dompet, Budget, Goals, Gift, Reminder, Archive, Pengaturan).
- **Mobile Bottom Nav:** 5 slot (`Beranda`, `Transaksi`, FAB `+` Tengah `navAdd`, `Laporan`, `Akun`).
- **Kekurangan:** Di layar desktop tidak ada dedicated sidebar yang elegan; menu tersebar antara nav atas, grid fitur di beranda, dan bottom nav.

## 3. Halaman Utama (`page-home` — Beranda)
- **Wallet & Asset Carousel:** Menampilkan total likuiditas & aset + kartu 5 rekening hardcoded (`BCA`, `SeaBank`, `Bibit`, `E-Wallet`, `Tunai`) beserta nomor mask statis (`•••• 4109`, dll) dan tombol quick `Catat` / `Transfer`.
- **Arta Insight Banner:** Menampilkan `Aman belanja Rp X / hari` (rule-based calculation).
- **Catat Instan (1-Tap):** 4 preset cepat (`Kopi -22rb`, `Makan -35rb`, `Bensin -30rb`, `Parkir -15rb`).
- **Grid Fitur & Perencanaan:** Ringkasan shortcut ke Budget (`%`), Goals (count), Reminder (count), Gift (count), Transfer (count akun), Archive (Bulanan).
- **Aktivitas Terbaru:** List transaksi terbaru + link `Semua Riwayat ->`.

## 4. Transaksi & Riwayat (`page-history`)
- **Form Tambah/Edit Transaksi:** Modal dengan tipe (`Pengeluaran`, `Pemasukan`, `Transfer`), quick amounts (`+500rb`, `+1jt`, `+2jt`, `+5jt`), pemilihan akun (`accountInput`), kategori (`Makanan`, `Makanan & Minuman`, `Transportasi`, `Belanja`, `Tagihan`, `Hiburan`, `Gaji`, `Freelance`, `Investasi`, `Tabungan`, `Transfer`, `Lainnya`), tanggal, dan catatan.
- **Filter & Pencarian:** Search text, filter jenis (`Semua Jenis`, `Pengeluaran`, `Pemasukan`, `Transfer`), sorting (`Terbaru`, `Terlama`, `Nominal Tertinggi`), filter akun, filter kategori, tombol `Reset Filter`.
- **Grouping:** Dikelompokkan berdasarkan tanggal (e.g., `Hari Ini • 2026-11-28`).
- **Kekurangan:** List akun di filter dan form di-hardcode. Edit/Delete UX kurang memiliki konfirmasi halus.

## 5. Dompet & Rekening (`page-account`)
- **Tampilan:** Menampilkan `Total Kekayaan Bersih (5 Akun)` dan daftar 5 kartu akun statis beserta persentase kontribusi aset dan tombol `Catat` / `Transfer`.
- **Transfer Modal (`transferModal`):** Transfer antar akun dari `transferFrom` ke `transferTo`, nominal, tanggal.
- **Kekurangan Kritis:** Pengguna **tidak dapat** menambah, mengedit, mengarsipkan, atau menghapus rekening sendiri. Nama bank, saldo awal, tipe akun, ikon, dan warna tidak dinamis.

## 6. Budget (`page-budget`)
- **Arta Budget Monitor:** Menampilkan daftar budget bulanan per kategori, status (`Aman` / warning / over), nominal terpakai vs batas, persentase terpakai, dan sisa budget.
- **Buat Budget Modal (`budgetModal`):** Kategori (text bebas), nominal batas, bulan (`YYYY-MM`).
- **Kekurangan:** Kategori di input budget berupa free-text tanpa sinkronisasi penuh dengan daftar kategori transaksi, sehingga rawan mismatch (contoh pada data riil: kategori `2310031231`).

## 7. Financial Goals (`page-goals`)
- **Daftar Target:** Nama target, kategori (Liburan, Darurat, Pendidikan, Kendaraan, Elektronik, Pernikahan, Lainnya), rekening terkait, target tanggal, progress bar %, nominal terkumpul vs target, sisa kurang.
- **Aksi Goal:** Tombol `Tarik` & `+ Setor Tabungan` membuka `goalProgressModal` dengan quick amount (`+100rb`, `25% Sisa`, `50% Sisa`, `Penuhi`) dan pemilihan rekening sumber/tujuan. Juga terdapat `quickSavingsModal` dari FAB/Home.
- **Kekurangan:** Tidak menampilkan riwayat log kontribusi/penarikan secara terperinci pada masing-masing goal.

## 8. Gift Planner (`page-gift`)
- **Daftar Rencana Kado:** Menampilkan countdown hari menuju event (`79 hari lagi`), kategori (`Ulang Tahun`, `Wisuda`, `Pernikahan`, `Natal`, `Lebaran`, `Lainnya`), nama kado, tanggal event, nominal budget, dan status (`Belum Dibeli` / `Sudah Dibeli`).
- **Aksi:** Tombol `Tandai Sudah Beli`, tambah/edit via `giftModal`.

## 9. Reminder, Bills & Installments (`page-reminder`)
- **Daftar Reminder:** Menampilkan tipe (`Cicilan`, dll), judul, tanggal jatuh tempo, nominal/bulan, progress terbayar (`50% terbayar (6/12 bln)`), total nominal vs sisa, dan tombol `Bayar Tagihan`.
- **Modal Bayar (`reminderPayModal`):** Pemilihan rekening sumber, nominal bayar, jumlah bulan/cicilan (`rpay-months`), tombol `Bayar & Potong Saldo Sekarang`.
- **Tambah Reminder (`reminderModal`):** Judul, total nominal, cicilan per bulan, tenor (`Tidak ditentukan`, `3/6/12/24 bulan`), tanggal jatuh tempo, kategori (`Hutang`, `Tagihan`, `Cicilan`, `Pinjaman`, `Lainnya`), catatan.

## 10. Analitik (`page-insight`) & Archive (`page-archive`)
- **Analitik:** Toggle `Analisis Pengeluaran` / `Analisis Pemasukan`, total bulan ini, `% Rasio Hemat`, grafik `Tren Mingguan (Bulan Ini)`, dan `Distribusi per Kategori`.
- **Archive:** Rekap bulanan (jumlah transaksi, net cash flow, total pemasukan `+Rp`, total pengeluaran `-Rp`).
- **Kekurangan:** Grafik mingguan masih sangat sederhana, tidak ada filter rentang periode (harian/mingguan/bulanan/tahunan) atau analitik per rekening.

## 11. Settings & Arta AI
- **Pengaturan (`page-settings`):** Info profil user (inisial avatar + email), tombol `Keluar`, toggle `Dark Mode (Obsidian)`.
- **Arta Modal (`artaModal`):** Modal insight rule-based (`Halo, aku Arta!`).
- **Kekurangan:** Belum ada fitur Export CSV, Backup/Restore JSON, manajemen kategori custom, pengaturan visibilitas saldo (privacy mode).
