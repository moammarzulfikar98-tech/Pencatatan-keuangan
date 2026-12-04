# SUPABASE AUDIT — ARTA V2

**Tanggal Audit:** 2026-11-28  
**Auditor:** `@back-dev`  
**Mode:** Read-Only Verification  

---

## 1. Identitas & Tingkat Akses Project
- **Supabase Project URL:** `https://tcmngkjrgkmtvdnyydqc.supabase.co`
- **Access Key Type:** Publishable / Anon Key (Client-side).
- **Tingkat Akses:**
  - **Read & Write Data (Authenticated RLS):** Ya, melalui sesi user `supabase.auth.signInWithPassword` untuk 5 tabel inti.
  - **Administrative / DDL Access:** **Tidak tersedia** secara langsung melalui anon key (tidak ada Service Role Key atau RPC DDL). Pembuatan/perubahan skema tabel (`accounts`, dll.) wajib disiapkan dalam file SQL migration dan dieksekusi oleh pemilik project melalui Supabase SQL Editor setelah persetujuan.

---

## 2. Daftar Tabel Aktif di Database (`public` schema)

Dari pemeriksaan langsung terhadap schema cache dan query terautentikasi:

| Tabel | Status | Primary Key | RLS Aktif | Keterangan |
|---|---|---|---|---|
| `transactions` | Aktif | `id` (`bigint`) | Ya | Menyimpan pemasukan, pengeluaran, dan entri transfer ganda. |
| `budgets` | Aktif | `id` (`bigint`) | Ya | Batas anggaran per kategori per bulan (`YYYY-MM`). |
| `goals` | Aktif | `id` (`bigint`) | Ya | Target tabungan, saldo terkumpul, dan rekening penampung. |
| `gift_tracker` | Aktif | `id` (`uuid`) | Ya | Rencana hadiah, tanggal acara, nominal, dan status. |
| `payment_reminders` | Aktif | `id` (`uuid`) | Ya | Tagihan dan cicilan berulang (`is_recurring`, `tenor_bulan`). |
| `accounts` | **Belum Ada** | — | — | Diperlukan untuk **Dynamic Accounts & Wallets**. |

---

## 3. Verifikasi Row Level Security (RLS)
- **Anonymous Request (tanpa JWT):**
  - `transactions`: `0` rows returned.
  - `goals`: `0` rows returned.
  - `gift_tracker`: `0` rows returned.
  - `payment_reminders`: `0` rows returned.
  - `budgets`: mengembalikan `count: 1` pada `head: true` dengan anon key (perlu dipastikan RLS `SELECT` pada `budgets` memeriksa `auth.uid() = user_id` saat review keamanan).
- **Authenticated Request:**
  - Semua query terisolasi ke `user_id` pengguna yang login (`[REDACTED_USER_ID]`).
  - Data existing user uji aman dan utuh (1 budget, 1 goal, 1 gift, 2 payment reminders).

---

## 4. Temuan & Rekomendasi Arsitektur
1. **Hardcoded Accounts pada V1:** Aplikasi lama mengandalkan array statis `["Tunai", "BCA", "SeaBank", "Bibit", "E-Wallet"]` dan menyimpannya sebagai plain text pada kolom `transactions.account` dan `goals.account`.
2. **Kebutuhan Tabel `accounts`:** Perlu dibuat tabel `public.accounts` berbasis `uuid` per `user_id` untuk menampung metadata rekening kustom (nama, jenis, institusi, saldo awal, ikon, warna, urutan, status arsip, `include_in_net_worth`).
3. **Backward Compatibility:** Kolom `transactions.account` (`text`) harus tetap diisi nama rekening agar aplikasi V1 tetap dapat membaca transaksi baru tanpa error selama masa transisi.
