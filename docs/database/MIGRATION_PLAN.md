# MIGRATION PLAN: DYNAMIC ACCOUNTS — ARTA V2

## 1. Ringkasan
Migrasi menambahkan tabel `public.accounts` ke database Supabase untuk mendukung pengelolaan rekening dinamis yang sepenuhnya dapat disesuaikan oleh pengguna, tanpa merusak transaksi atau entitas lain di V1.

---

## 2. Naskah SQL Migration (`supabase/migrations/20261128_create_accounts_table.sql`)

```sql
-- Migration: Create public.accounts for Arta V2 Dynamic Accounts & Wallets
CREATE TABLE IF NOT EXISTS public.accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    account_type TEXT NOT NULL DEFAULT 'bank',
    custom_type_label TEXT,
    institution_name TEXT,
    initial_balance NUMERIC NOT NULL DEFAULT 0,
    initial_balance_date DATE NOT NULL DEFAULT CURRENT_DATE,
    currency TEXT NOT NULL DEFAULT 'IDR',
    icon TEXT NOT NULL DEFAULT 'landmark',
    color TEXT NOT NULL DEFAULT '#0F766E',
    notes TEXT,
    include_in_net_worth BOOLEAN NOT NULL DEFAULT true,
    is_liability BOOLEAN NOT NULL DEFAULT false,
    is_archived BOOLEAN NOT NULL DEFAULT false,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT accounts_user_name_unique UNIQUE(user_id, name)
);

-- Indexes for fast query
CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON public.accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_accounts_sort_order ON public.accounts(user_id, sort_order);

-- Enable RLS
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can manage their own accounts"
    ON public.accounts
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
```

---

## 3. Eksekusi & Fitur Atomik Tambahan
- **Atomic Rename RPC (`public.rename_user_account`):** Ditambahkan pada file migrasi `supabase/migrations/20261128_create_accounts_table.sql` agar perubahan nama rekening di masa depan melakukan cascade update ke `transactions.account` dan `goals.account` dalam satu transaksi PostgreSQL yang aman.
- **Status:** **DITAHAN** (Review-only). Tidak dijalankan otomatis ke remote database.
- **Aplikasi V2:** Otomatis mendeteksi apakah tabel `accounts` ada via adapter fallback (`accountPersistenceMode: 'supabase' | 'local_fallback'`); saat tabel sudah dimigrasi, akun lokal dan legacy V1 otomatis disinkronkan ke `public.accounts`.
