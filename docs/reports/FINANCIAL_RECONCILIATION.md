# FINANCIAL RECONCILIATION — ARTA V2 (PHASE 13)

**Target:** `https://pencatatan-keuangan-phi.vercel.app/`  
**Akun Pengujian:** Akun QA Terisolasi (Zero Personal Data Mutation)

---

## 1. Baseline Rekening Awal
| Rekening | Tipe | Saldo Awal Expected | Saldo Awal Actual | Selisih | Status |
|---|---|---:|---:|---:|---|
| `BCA QA` | Bank | Rp0 | Rp0 | Rp0 | PASS |
| `SeaBank QA` | Tabungan | Rp0 | Rp0 | Rp0 | PASS |

## 2. Ledger 7 Transaksi Terkontrol (TC-06)
| No | Jenis | Rekening | Nominal | Expected `BCA QA` | Expected `SeaBank QA` | Expected Total | Actual | Selisih | Status |
|---:|---|---|---:|---:|---:|---:|---|---|---|
| 1 | Pemasukan — Gaji | `BCA QA` | Rp5.000.000 | Rp5.000.000 | Rp0 | Rp5.000.000 | `Rp5.000.000` / `Rp0` | Rp0 | PASS |
| 2 | Pemasukan — Freelance | `SeaBank QA` | Rp1.500.000 | Rp5.000.000 | Rp1.500.000 | Rp6.500.000 | `Rp5.000.000` / `Rp1.500.000` | Rp0 | PASS |
| 3 | Pengeluaran — Makanan | `BCA QA` | Rp250.000 | Rp4.750.000 | Rp1.500.000 | Rp6.250.000 | `Rp4.750.000` / `Rp1.500.000` | Rp0 | PASS |
| 4 | Pengeluaran — Transportasi | `BCA QA` | Rp150.000 | Rp4.600.000 | Rp1.500.000 | Rp6.100.000 | `Rp4.600.000` / `Rp1.500.000` | Rp0 | PASS |
| 5 | Pengeluaran — Belanja | `SeaBank QA` | Rp350.000 | Rp4.600.000 | Rp1.150.000 | Rp5.750.000 | `Rp4.600.000` / `Rp1.150.000` | Rp0 | PASS |
| 6 | Transfer | `BCA QA` → `SeaBank QA` | Rp1.000.000 | Rp3.600.000 | Rp2.150.000 | Rp5.750.000 | `Rp3.600.000` / `Rp2.150.000` | Rp0 | PASS |
| 7 | Transfer | `SeaBank QA` → `BCA QA` | Rp200.000 | Rp3.800.000 | Rp1.950.000 | Rp5.750.000 | `Rp3.800.000` / `Rp1.950.000` | Rp0 | PASS |

**Summary Expected vs Actual:**
- Total Pemasukan: Expected `Rp6.500.000` | Actual: `Rp6.500.000` (Rp0 selisih)
- Total Pengeluaran: Expected `Rp750.000` | Actual: `Rp750.000` (Rp0 selisih)
- Total Kekayaan / Saldo: Expected `Rp5.750.000` | Actual: `Rp5.750.000` (Rp0 selisih)

## 3. Target Tabungan `Rakit PC QA` (Target: Rp2.700.000 — TC-09)
| Langkah | Aksi | Rekening | Nominal | Expected Tabungan | Expected Progress | Expected `BCA QA` | Actual | Status |
|---:|---|---|---:|---:|---:|---:|---|---|
| 1 | Setor | `BCA QA` | Rp300.000 | Rp300.000 | 11,11% | Rp3.500.000 | Rp300.000 (11,11%), BCA QA Rp3.500.000 | PASS |
| 2 | Setor | `BCA QA` | Rp600.000 | Rp900.000 | 33,33% | Rp2.900.000 | Rp900.000 (33,33%), BCA QA Rp2.900.000 | PASS |
| 3 | Tarik | `BCA QA` | Rp150.000 | Rp750.000 | 27,78% | Rp3.050.000 | Rp750.000 (27,78%), BCA QA Rp3.050.000, Total Kekayaan Rp5.750.000 | PASS |

## 4. Anggaran Bulanan (TC-10)
| Kategori | Limit | Pengeluaran Aktual | Expected % | Actual % | Status |
|---|---:|---:|---:|---|---|
| `Makanan` | Rp1.000.000 | Rp250.000 | 25% | 25% | PASS |
| `Transportasi` | Rp500.000 | Rp150.000 | 30% | 30% | PASS |
| `Belanja` | Rp750.000 | Rp350.000 | 46,67% | 47% (rounded) | PASS |
