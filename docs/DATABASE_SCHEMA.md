# DATABASE SCHEMA — ARTA V2

Dokumentasi skema aktual (5 tabel eksisting) dan skema perluasan (`public.accounts`).

---

## 1. Tabel Eksisting (Production)

### A. `public.transactions`
| Kolom | Tipe Data | Nullable | Keterangan |
|---|---|---|---|
| `id` | `bigint` (PK) | NO | Auto-increment identity |
| `user_id` | `uuid` | NO | FK ke `auth.users.id` |
| `type` | `text` | NO | `'income'` \| `'expense'` |
| `description` | `text` | YES | Deskripsi / catatan transaksi |
| `amount` | `numeric` / `bigint` | NO | Nominal transaksi (Rupiah) |
| `account` | `text` | NO | Nama rekening (e.g. `'BCA'`, `'Tunai'`, atau nama custom) |
| `category` | `text` | NO | Kategori transaksi (e.g. `'Makanan'`, `'Transfer'`, `'Tagihan'`) |
| `transaction_date` | `date` / `text` | NO | Format `YYYY-MM-DD` |
| `created_at` | `timestamptz` | NO | Default `now()` |

*Catatan: Transfer antar rekening pada V1 disimpan sebagai 2 baris transaksi (`expense` pada akun sumber + `income` pada akun tujuan dengan `category = 'Transfer'`).*

### B. `public.budgets`
| Kolom | Tipe Data | Nullable | Keterangan |
|---|---|---|---|
| `id` | `bigint` (PK) | NO | Auto-increment identity |
| `user_id` | `uuid` | NO | Pemilik budget |
| `category` | `text` | NO | Nama kategori yang dibatasi |
| `budget_limit` | `numeric` / `bigint` | NO | Batas nominal bulanan |
| `period` | `text` | NO | Periode bulan `YYYY-MM` |
| `created_at` | `timestamptz` | NO | Default `now()` |

### C. `public.goals`
| Kolom | Tipe Data | Nullable | Keterangan |
|---|---|---|---|
| `id` | `bigint` (PK) | NO | Auto-increment identity |
| `user_id` | `uuid` | NO | Pemilik target tabungan |
| `name` | `text` | NO | Nama goal |
| `target_amount` | `numeric` / `bigint` | NO | Target nominal |
| `saved_amount` | `numeric` / `bigint` | NO | Nominal terkumpul saat ini |
| `account` | `text` | YES | Rekening penampung terkait |
| `category` | `text` | YES | Kategori goal |
| `target_date` | `date` / `text` | YES | Target tanggal (`YYYY-MM-DD`) |
| `created_at` | `timestamptz` | NO | Default `now()` |

### D. `public.gift_tracker`
| Kolom | Tipe Data | Nullable | Keterangan |
|---|---|---|---|
| `id` | `uuid` (PK) | NO | Default `gen_random_uuid()` |
| `user_id` | `uuid` | NO | Pemilik rencana hadiah |
| `gift_name` | `text` | NO | Nama hadiah |
| `amount` | `numeric` / `bigint` | NO | Estimasi/nominal budget hadiah |
| `category` | `text` | YES | Jenis acara (`Ulang Tahun`, `Wisuda`, dll.) |
| `event_date` | `date` / `text` | YES | Tanggal acara (`YYYY-MM-DD`) |
| `status` | `text` | NO | `'Belum Dibeli'` \| `'Sudah Dibeli'` |
| `note` | `text` | YES | Catatan tambahan |
| `created_at` | `timestamptz` | NO | Default `now()` |

### E. `public.payment_reminders`
| Kolom | Tipe Data | Nullable | Keterangan |
|---|---|---|---|
| `id` | `uuid` (PK) | NO | Default `gen_random_uuid()` |
| `user_id` | `uuid` | NO | Pemilik tagihan |
| `title` | `text` | NO | Nama tagihan/cicilan |
| `total_amount` | `numeric` / `bigint` | YES | Total nilai kewajiban |
| `paid_amount` | `numeric` / `bigint` | NO | Nominal yang sudah dibayar |
| `due_date` | `date` / `text` | NO | Tanggal jatuh tempo (`YYYY-MM-DD`) |
| `category` | `text` | YES | `'Cicilan'`, `'Tagihan'`, `'Hutang'`, dll. |
| `is_recurring` | `boolean` | YES | Penanda tagihan berulang |
| `monthly_amount` | `numeric` / `bigint` | YES | Nominal cicilan/tagihan per bulan |
| `tenor_bulan` | `integer` | YES | Total tenor cicilan (0 jika tanpa tenor) |
| `note` | `text` | YES | Catatan tambahan |
| `created_at` | `timestamptz` | NO | Default `now()` |

---

## 2. Tabel Baru (Rencana Migrasi Dynamic Accounts)

### F. `public.accounts`
| Kolom | Tipe Data | Nullable | Default | Keterangan |
|---|---|---|---|---|
| `id` | `uuid` (PK) | NO | `gen_random_uuid()` | ID unik rekening |
| `user_id` | `uuid` | NO | — | FK ke `auth.users.id` |
| `name` | `text` | NO | — | Nama rekening kustom (unik per `user_id`) |
| `account_type` | `text` | NO | `'bank'` | `'bank' \| 'cash' \| 'ewallet' \| 'savings' \| 'investment' \| 'deposit' \| 'credit_card' \| 'other'` |
| `custom_type_label` | `text` | YES | `NULL` | Label jenis akun jika `account_type = 'other'` |
| `institution_name` | `text` | YES | `NULL` | Nama bank/platform (mis. BCA, SeaBank, Bibit, Mandiri) |
| `initial_balance` | `numeric` | NO | `0` | Saldo awal saat rekening dibuat |
| `initial_balance_date` | `date` | NO | `CURRENT_DATE` | Tanggal pencatatan saldo awal |
| `currency` | `text` | NO | `'IDR'` | Kode mata uang |
| `icon` | `text` | NO | `'landmark'` | Identifier ikon Lucide |
| `color` | `text` | NO | `'#0F766E'` | Hex warna identitas kartu |
| `notes` | `text` | YES | `NULL` | Catatan opsional |
| `include_in_net_worth` | `boolean` | NO | `true` | Dihitung dalam total aset / net worth |
| `is_liability` | `boolean` | NO | `false` | True untuk kartu kredit / akun kewajiban |
| `is_archived` | `boolean` | NO | `false` | Soft-archive (tidak muncul di dropdown transaksi baru) |
| `sort_order` | `integer` | NO | `0` | Urutan tampilan kartu |
| `created_at` | `timestamptz` | NO | `now()` | Waktu pembuatan |
| `updated_at` | `timestamptz` | NO | `now()` | Waktu pembaruan terakhir |
