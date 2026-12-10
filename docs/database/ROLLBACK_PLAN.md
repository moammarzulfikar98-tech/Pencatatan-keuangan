# ROLLBACK PLAN — ARTA V2

Jika migrasi tabel `public.accounts` perlu dibatalkan di masa mendatang:

```sql
-- Rollback script for accounts table & atomic rename RPC
DROP FUNCTION IF EXISTS public.rename_user_account(UUID, TEXT);
DROP POLICY IF EXISTS "Users can manage their own accounts" ON public.accounts;
DROP TABLE IF EXISTS public.accounts CASCADE;
```

**Dampak Rollback:**
- Tabel `transactions`, `budgets`, `goals`, `gift_tracker`, dan `payment_reminders` tetap 100% utuh karena tidak ada perubahan kolom fisik pada tabel-tabel tersebut.
- Aplikasi V1 tetap dapat berjalan normal tanpa interupsi.
