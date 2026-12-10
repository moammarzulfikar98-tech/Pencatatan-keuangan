# BUG REPORT — ARTA V2 (PHASE 13 FULL FUNCTIONAL AUDIT)

**Target:** `https://pencatatan-keuangan-phi.vercel.app/`  
**Severity Scale:** `Critical` | `High` | `Medium` | `Low`

---

## Active & Resolved Defects

- **Defect ID:** `BUG-P13-01`
- **Severity:** `Critical`
- **Test ID:** `TC-06`
- **Steps to Reproduce:**
  1. Buka modal `+ Catat` (`QuickTransactionModal`).
  2. Klik tab `Pemasukan` atau `Transfer`.
- **Expected Result:** Tab modal berpindah ke `Pemasukan` / `Transfer`, menampilkan kategori pemasukan atau dropdown rekening tujuan transfer.
- **Actual Result:** Tab langsung reset kembali ke `Pengeluaran` setiap kali state modal berubah, sehingga seluruh transaksi dari modal `+ Catat` tercatat sebagai `Pengeluaran`.
- **Root Cause:** Pada `src/components/modals/QuickTransactionModal.tsx`, `activeAccounts = accounts.filter(...)` tidak di-memoize dan dimasukkan ke dependency array `useEffect(..., [open, defaultTab, activeAccounts, ...])` yang juga memanggil `setTab(defaultTab)`. Setiap re-render menghasilkan referensi array baru sehingga `setTab('expense')` terpanggil ulang.
- **Fix & Regression Test:** Memoize `activeAccounts` dengan `useMemo` dan pisahkan `useEffect(() => { if (open) setTab(defaultTab); }, [open, defaultTab])`.
- **Retest Status:** `PASS` — Terverifikasi pada production `dpl_GAYeB9kKgwg5eLkhRwvyVD5GcuRP` (`TC-06` 7 transaksi ledger akurat tanpa selisih).

- **Defect ID:** `BUG-P13-02`
- **Severity:** `Critical`
- **Test ID:** `TC-09`, `TC-13`, `TC-14`
- **Steps to Reproduce:**
  1. Lakukan `Setor` Rp300.000 + Rp600.000 dan `Tarik` Rp150.000 pada Target Tabungan `Rakit PC QA`.
  2. Periksa `Beranda` dan `Analitik`.
- **Expected Result:** Setoran/penarikan tabungan tidak dihitung sebagai pengeluaran konsumtif/pemasukan baru, dan `Total Kekayaan Bersih` tetap Rp5.750.000.
- **Actual Result:** `Pemasukan` naik menjadi Rp6.650.000 (+150rb), `Pengeluaran` naik menjadi Rp1.650.000 (+900rb), Donut Chart menampilkan `Tabungan 55%`, dan `Total Kekayaan Bersih` turun menjadi Rp5.000.000.
- **Root Cause:** `calculateMonthlyCashflow()`, `buildSixMonthSeries()`, dan `AnalyticsPage` hanya mengecualikan `category === 'Transfer'`, bukan pergerakan internal tabungan (`Setor Goal:` / `Cairkan Goal:`). Selain itu, `calculateNetWorth()` belum menjumlahkan `goals.saved_amount` ke `totalAssets`.
- **Fix & Regression Test:** Tambah `isInternalLedgerMove()` di `src/services/ledgerEngine.ts`, terapkan di `calculateMonthlyCashflow`, `src/lib/utils.ts`, dan `src/pages/AnalyticsPage.tsx`; tambahkan `totalGoalSavings` di `calculateNetWorth()` (`useArtaData.tsx` meneruskan `goals`). Ditambahkan regression test di `src/services/ledgerEngine.test.ts`.
- **Retest Status:** `PASS` — Terverifikasi pada production `dpl_Ej2E5zWhZNUbxUpChbXLTNqVcaqu`: Total Kekayaan Rp5.750.000, In Rp6.500.000, Out Rp750.000, Donut Chart bersih tanpa `Tabungan 55%`.

- **Defect ID:** `BUG-P13-03`
- **Severity:** `High`
- **Test ID:** `TC-11`
- **Steps to Reproduce:**
  1. Buka `Perencanaan` -> `Cicilan & Tagihan` -> `Tambah Tagihan`.
  2. Isi Nama `Listrik QA`, Tagihan per Bulan `200000`, biarkan `Total Cicilan (Opsional)` kosong, lalu klik `Simpan Pengingat`.
- **Expected Result:** Tagihan rutin tersimpan ke Supabase dan muncul di daftar.
- **Actual Result:** Gagal tersimpan secara diam-diam (silent failure): Supabase melempar `null value in column "total_amount" of relation "payment_reminders" violates not-null constraint` dan `RemindersPage.tsx` tidak memiliki blok `catch`.
- **Root Cause:** Kolom `payment_reminders.total_amount` berstatus `NOT NULL` di Supabase, sementara `reminderRepository.ts` mengirim `null` saat `total_amount` dikosongkan. `RemindersPage.tsx` juga tidak menangkap error pada `handleCreate`/`handlePay`.
- **Fix & Regression Test:** Fallback `total_amount: input.total_amount ?? Number(input.monthly_amount)` di `src/services/reminderRepository.ts` serta tambah `catch (err)` + `toast(...)` di `src/pages/RemindersPage.tsx`.
- **Retest Status:** `PASS` — Terverifikasi pada production `dpl_Ej2E5zWhZNUbxUpChbXLTNqVcaqu`: `Listrik QA` tersimpan & tampil di UI.

- **Defect ID:** `BUG-P13-04`
- **Severity:** `Low`
- **Test ID:** `TC-16`
- **Steps to Reproduce:**
  1. Aktifkan `Privacy Mode` (ikon mata).
  2. Buka `Beranda` atau `Analitik`.
- **Expected Result:** Seluruh informasi nominal pada chart termasuk sumbu-Y ikut termasker.
- **Actual Result:** Label sumbu-Y (`2jt`, `4jt`, `6jt`, `8jt`) masih menampilkan skala nominal.
- **Root Cause:** `YAxis tickFormatter` di `DashboardPage.tsx` dan `AnalyticsPage.tsx` belum memeriksa prop `privacyMode`.
- **Fix & Regression Test:** Masker `tickFormatter` ke `'•••'` saat `privacyMode === true` di `DashboardPage.tsx` & `AnalyticsPage.tsx`.
- **Retest Status:** `PASS` — Terverifikasi pada production `dpl_Ej2E5zWhZNUbxUpChbXLTNqVcaqu`: label sumbu-Y termasker `•••`.

## Phase 14 QA Blocker
- **Defect ID:** `BLOCKER-P14-01`
- **Severity:** High (release gate)
- **Affected component:** Authenticated headed-browser QA environment
- **Reproduction:** Open local preview or production in the managed headed browser; no valid isolated QA session is available. Existing `docs/qa_sidebar/desktop-expanded.png` and `desktop-collapsed.png` captured `ERR_CONNECTION_REFUSED`, not application UI.
- **Expected:** Authenticated isolated QA session available for sidebar navigation, persistence, keyboard, modal, theme, breakpoint, and long-amount verification.
- **Actual:** AuthPage renders; authenticated sidebar states cannot be exercised without secure credentials/session.
- **Resolution status:** Open. No auth bypass, password guessing, manual credential entry, or production mutation performed.
- **Owner:** @back-dev / @web-designer
- **Release impact:** T14.4–T14.6 blocked; no commit/push/deployment until retest evidence exists.

### Template Entri Bug
- **Defect ID:** `BUG-P13-XX`
- **Severity:** `Critical | High | Medium | Low`
- **Test ID:** `TC-XX`
- **Steps to Reproduce:**
- **Expected Result:**
- **Actual Result:**
- **Root Cause:**
- **Fix & Regression Test:**
- **Retest Status:**
