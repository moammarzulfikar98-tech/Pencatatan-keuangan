# TECHNICAL QUALITY AUDIT (T5.2) — ARTA V2

**Tanggal Audit:** 2026-11-28  
**Auditor:** `@back-dev`  
**Target:** Supabase Production (`tcmngkjrgkmtvdnyydqc.supabase.co`) & `src/services/` Data Access Layer  

---

## 1. Ringkasan Temuan & Status Aktual

| Area Audit | Kondisi Ditemukan | Tindakan / Mitigasi | Status |
|---|---|---|---|
| **Tabel `public.accounts` di Production** | **Belum tersedia** (`PGRST205: Could not find table 'public.accounts'`). | Draf migrasi lengkap (`supabase/migrations/20261128_create_accounts_table.sql`) + `MIGRATION_PLAN.md` + `ROLLBACK_PLAN.md` siap dijalankan setelah persetujuan user. **Zero DDL dijalankan otomatis.** | **READY FOR MIGRATION** |
| **Supabase Persistence vs `localStorage` Fallback** | Saat `public.accounts` belum ada, `accountRepository` menggunakan `localStorage` (`arta_v2_accounts_<userId>`). | Ditambahkan **auto-migration seed** saat `public.accounts` aktif (otomatis mengunggah akun lokal + legacy V1 ke Supabase) serta **`accountPersistenceMode`** (`'supabase' \| 'local_fallback'`) agar aplikasi tidak mengklaim sinkronisasi cloud sebelum migrasi dijalankan. | **RESOLVED** |
| **Cross-Device Synchronization** | Transaksi, Budget, Goals, Gifts, dan Reminders **sudah 100% tersinkronisasi** via Supabase PostgreSQL. Custom accounts baru hanya tersinkronisasi lintas perangkat setelah `public.accounts` dimigrasi. | Didokumentasikan secara transparan; mekanisme auto-sync ke `public.accounts` langsung aktif begitu tabel tersedia. | **VERIFIED** |
| **Account Rename Behavior & Data Integrity** | **BUG DITEMUKAN:** `updateAccount` sebelumnya hanya mengubah `accounts.name` tanpa memperbarui `transactions.account` & `goals.account` yang bertipe `text`, sehingga saldo historis terputus. | Diperbaiki pada `accountRepository.updateAccount()` dan `useArtaData.tsx` untuk **cascade rename** ke `transactions` & `goals` + disiapkan RPC PostgreSQL atomik `public.rename_user_account()` di draf migrasi. | **FIXED** |
| **Stable Account ID & Delete Safety** | `deleteAccount` sebelumnya langsung menghapus rekening meski masih memiliki transaksi/goal. | Ditambahkan guard pada `accountRepository.deleteAccount()` untuk memblokir penghapusan fisik jika rekening memiliki transaksi/goal dan mengarahkan ke **Archive** (`is_archived = true`). | **FIXED** |
| **Atomic Transfer** | `transactionRepository.createTransfer()` mengirim pasangan `expense` + `income` dalam **1 PostgreSQL `INSERT` array statement** (atomik di tingkat statement). | Ditambahkan validasi `fromAccount !== toAccount`, `amount > 0`, serta **compensation rollback** di `goalRepository` (`depositGoal`/`withdrawGoal`) dan `reminderRepository` (`payReminder`) jika `insert transaction` gagal setelah update saldo goal/tagihan. | **VERIFIED & HARDENED** |
| **Duplicate Transaction Prevention** | Sebelumnya hanya mengandalkan disable state tombol UI. | Ditambahkan `assertNotDuplicate()` (jendela proteksi 2 detik per payload hash) pada `transactionRepository.createTransaction()` dan `createTransfer()`. | **HARDENED** |
| **RLS & Security** | Terverifikasi ulang: request anonim pada `transactions`, `budgets`, `goals`, `gift_tracker`, dan `payment_reminders` mengembalikan `0` baris (`rows=0, count=0`). Tidak ada `service_role` key di frontend. | Policy RLS `public.accounts` (`auth.uid() = user_id`) disertakan pada migrasi. | **PASS** |

---

## 2. Catatan Penting Sebelum Production Deployment
1. **Jalankan Migrasi SQL (`20261128_create_accounts_table.sql`)** di Supabase SQL Editor saat user menyetujui fase migrasi, agar fitur **Dynamic Accounts** beralih dari `local_fallback` menjadi **100% cloud-synced lintas perangkat**.
2. Data existing user (`[REDACTED_USER_EMAIL]`) tetap 100% utuh dan tidak disentuh selama audit.
