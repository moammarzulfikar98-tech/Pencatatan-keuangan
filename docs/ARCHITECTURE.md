# ARCHITECTURE — ARTA V2

## 1. Pola Arsitektur
Arta V2 menggunakan **Layered Modular Architecture** berbasis React + TypeScript + Supabase:

```text
src/
├── types/          # Domain models & Zod validation schemas (zero any)
├── services/       # Supabase client & Repository Pattern (Data Access Layer)
│   ├── supabase.ts
│   ├── authService.ts
│   ├── accountRepository.ts
│   ├── transactionRepository.ts
│   ├── budgetRepository.ts
│   ├── goalRepository.ts
│   ├── giftRepository.ts
│   ├── reminderRepository.ts
│   └── ledgerEngine.ts    # Pure business logic (balance, net worth, cashflow, budget calc)
├── hooks/          # React state & cache synchronization hooks
├── components/     # Design system primitives & feature modals/drawers
└── pages/          # Route views (Dashboard, Accounts, Transactions, Budgets, Goals, Analytics, Archive, Settings)
```

---

## 2. Aliran Data & Ledger Engine
1. **Single Source of Truth untuk Saldo:**
   - Saldo setiap rekening dihitung secara deterministik oleh `ledgerEngine.ts`:
     `Saldo Rekening = initial_balance + SUM(income) - SUM(expense)`
   - **Transfer** direpresentasikan sebagai pasangan `expense` (akun asal) + `income` (akun tujuan) dengan kategori `'Transfer'`, sehingga:
     - Saldo masing-masing rekening berubah akurat.
     - Pada analitik *Cash Flow* (Pemasukan vs Pengeluaran murni), transaksi berkategori `'Transfer'` **dikecualikan** agar tidak menggelembungkan pemasukan/pengeluaran bulanan.
   - **Kewajiban (Credit Card / Liability):**
     - Akun dengan `is_liability = true` dihitung terpisah sebagai komponen kewajiban.
     - `Net Worth = Total Aset (include_in_net_worth && !is_liability) - Total Kewajiban`.

2. **Pencegahan Duplicate Submissions:**
   - Setiap mutasi (Catat Instan, Transfer, Bayar Tagihan, Setor Goal) menggunakan *idempotency/in-flight lock* di UI dan service layer agar klik ganda tidak menghasilkan baris ganda di Supabase.
