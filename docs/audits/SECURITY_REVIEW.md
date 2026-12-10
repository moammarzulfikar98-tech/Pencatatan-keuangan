# SECURITY REVIEW — ARTA V2

## 1. Keamanan Akses & Kredensial
- **Client Keys Only:** Frontend hanya menggunakan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`. Tidak ada `service_role` key pada kode frontend.
- **No Hardcoded Credentials:** Tidak ada password uji atau secret yang disimpan dalam source code, fixture tes, maupun dokumentasi.
- **Row Level Security (RLS) — Hasil Audit Pre-Deployment (2026-12-02):**
  - `public.accounts`, `goals`, `gift_tracker`, `payment_reminders`, `bot_users`: **AMAN** (anon & cross-user mengembalikan `0` baris).
  - `public.transactions` & `public.budgets`: **SUDAH DIREMEDIASI (`20261202170007`)** — seluruh policy permisif `{public}`/`{anon}` telah dihapus; hanya tersisa ownership policy `((select auth.uid()) = user_id)` untuk `authenticated` (terverifikasi `0` baris untuk anon & cross-user, `42501` untuk spoofing/transfer ownership).
  - **Auth Advisory:** `auth_leaked_password_protection` disabled di Supabase Auth (disarankan aktifkan di Dashboard).

## 2. Validasi & Integritas Data
- **Zod Validation Layer:** Setiap payload form (nominal > 0, tanggal valid, rekening tujuan != sumber, nama rekening unik) divalidasi di TypeScript service layer sebelum dikirim ke Supabase.
- **Idempotency Guard:** Pencegahan double-submit pada mutasi pembayaran tagihan, transfer, dan setor goal untuk menjaga integritas saldo.
- **Proteksi Arsip Rekening:** Rekening dengan transaksi aktif diarahkan ke soft-archive (`is_archived = true`), mencegah hilangnya jejak historis.
