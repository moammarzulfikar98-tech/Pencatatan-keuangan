# AUTHENTICATION FLOW — ARTA V2

## 1. Supabase Auth Integration
- **Metode Auth:** Email & Password via Supabase Auth (`supabase.auth.signInWithPassword` & `supabase.auth.signUp`).
- **Kompatibilitas:** Mempertahankan seluruh akun pengguna V1 tanpa perubahan schema auth.
- **Session Persistence:** Disimpan otomatis di `localStorage` melalui token Supabase (`sb-<ref>-auth-token`).
- **Protected Routes / Views:** Komponen rute mengecek `session` aktif. Jika `null`, diarahkan ke Auth Screen (Login / Register).
- **Auto Refresh:** `@supabase/supabase-js` otomatis menangani refresh JWT token secara transparan.
- **Logout:** Menjalankan `supabase.auth.signOut()`, membersihkan state memori, dan mengembalikan user ke tampilan Login.
