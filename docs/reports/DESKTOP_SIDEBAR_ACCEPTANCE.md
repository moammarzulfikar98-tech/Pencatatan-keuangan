# Acceptance — sidebar desktop Arta
Status: baseline source diperiksa; hasil browser untuk implementasi baru belum tersedia. Referensi: DESIGN_SYSTEM.md §3. Gunakan akun QA, simpan screenshot tanpa data pribadi. Jangan commit/push/deploy.

| Kasus | Langkah dan syarat lulus |
|---|---|
| Paritas | Dari sidebar expanded dan collapsed buka Beranda/dashboard, Transaksi/transactions, Dompet & Rekening/accounts, Anggaran Bulanan/budgets, Target Tabungan/goals, Tagihan & Cicilan/reminders, Rencana Hadiah/gifts, Analitik/analytics, Arsip Bulanan/archive, Pengaturan/settings. Cocokkan konten, judul top bar, dan tepat satu item aktif. Keluar adalah aksi auth, bukan page; uji terakhir. |
| Isolasi mobile | Buka Target Tabungan di desktop, ringkas sidebar, resize 1024 → 1023 → 1024 tanpa reload. Page dan data tidak berubah; hanya satu sistem navigasi dapat difokuskan; preferensi desktop tetap. Reload memulihkan lebar sidebar (bukan syarat persistensi activePage). Label mobile lama dari PLANNING_ITEMS/REPORT_ITEMS tidak ikut berubah. |
| Keyboard | Tab, Enter/Space pada toggle dan setiap item; saat collapsed nama aksesibel tetap ada, tooltip dapat dibaca saat fokus tanpa terpotong sidebar, focus-visible jelas. Scroll hingga Pengaturan dan Keluar tanpa menggulir halaman utama. |
| Quick actions | Dari modul selain dashboard, buka + Catat / Transfer, ganti tab lalu batalkan. Tidak menambah transaksi, halaman aktif tidak berubah, fokus kembali; theme dan privacy dapat digunakan tanpa navigasi. |
| Nominal panjang | Pada 320 dan 375 gunakan fixture QA lokal positif dan negatif (mis. -Rp 123.456.789.012.345). Bandingkan string lengkap dengan formatter; periksa bounding box teks, bukan hanya scrollWidth halaman. Privacy ON: nilai asli tidak muncul lewat tooltip/accessible name. Ulangi dengan saldo nol dan nominal biasa; tanpa ubah ledger. |
| Layout | 1920, 1440, 1280, 1024, 1023, 768, 430, 390, 375, 320 px × Light/Dark. Cek dock/sheet dan safe area mobile; overlap sidebar/topbar/chart, keterbacaan legend dan modal di desktop. Foto before/after, expanded/collapsed, serta bukti clipping sebelum menyatakan penyebab. |
| Regression | Laporkan hasil npm run build dan npx vitest run (baseline 30), console runtime, file berubah, screenshot, dan kasus belum diuji. Build sukses tidak menggantikan bukti visual. |
