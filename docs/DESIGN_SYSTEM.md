# ARTA V2 — CONTEMPORARY PREMIUM FINTECH DESIGN SYSTEM (ALTERNATIVE C)
**Document Status:** Final (Single Source of Truth — Approved Alternative C)  
**Author:** @web-designer (Senior UI/UX Designer & Creative Director)  
**Visual Direction:** *Contemporary Premium Fintech — Monochrome Edition (Alternative C: Luxury Minimalist)*  
**Reference Prototype:** `prototypes/alt-c-luxury-minimalist.html` (`alt_c_desktop.png`, `alt_c_mobile.png`)

---

## 1. MANDATORY COLOR PALETTE (STRICT MONOCHROME)

Seluruh styling wajib menggunakan semantic design tokens berikut (terdefinisi di `src/index.css` & `tailwind.config.js`). **Dilarang keras** menggunakan sky blue, slate, atau navy sebagai warna brand.

### 1.1 Base Monochrome Tokens
| Token | CSS Variable | Light Mode | Dark Mode | Usage |
|---|---|---|---|---|
| `arta-bg` | `--color-background` | `#FAFAF9` | `#101010` | Kanvas utama aplikasi |
| `arta-surface` | `--color-surface` | `#FFFFFF` | `#181818` | Panel, dialog, modal, bottom sheet |
| `arta-elevated` | `--color-surface-elevated` | `#F5F5F4` | `#222222` | Hover state, secondary container |
| `arta-fg` | `--color-fg` | `#141414` | `#F5F5F5` | Teks utama, angka saldo hero, judul |
| `arta-fg-secondary` | `--color-fg-secondary` | `#292524` | `#D4D4D4` | Sub-judul, label aktif |
| `arta-muted` | `--color-muted` | `#78716C` | `#A3A3A3` | Metadata, tanggal, label tidak aktif |
| `arta-border` | `--color-border` | `#E7E5E4` | `#303030` | Hairline divider `1px`, stroke kontrol |
| `arta-primary` | `--color-primary` | `#141414` | `#F5F5F5` | Primary CTA button, active state |
| `arta-primary-fg` | `--color-primary-fg` | `#FFFFFF` | `#141414` | Teks di dalam tombol primer |

### 1.2 Limited Semantic Tokens
| Token | Light Mode | Dark Mode | Usage |
|---|---|---|---|
| `arta-income` | `#15803D` | `#4ADE80` | Nominal pemasukan & indikator surplus |
| `arta-expense` | `#B91C1C` | `#F87171` | Nominal pengeluaran & over-budget |
| `arta-warning` | `#B45309` | `#FBBF24` | Peringatan mendekati batas & jatuh tempo |
| `arta-transfer` | `#525252` | `#A3A3A3` | Transfer internal (netral monokrom) |

*Catatan:* Warna custom rekening hanya diterapkan secara halus (titik indikator `8px` atau aksen tipis `border-l-2`), tidak boleh mendominasi UI.

---

## 2. TYPOGRAPHY SYSTEM (ALTERNATIVE C)

- **Editorial Display Family:** `Instrument Serif` (`font-serif`) untuk wordmark `Arta.`, heading halaman utama, modal titles, dan angka hero Net Worth.
- **UI & Numeric Family:** `Plus Jakarta Sans` (`font-sans`) + `.font-numeric` (`font-variant-numeric: tabular-nums; font-feature-settings: 'tnum' 1, 'cv05' 1`) untuk presisi nominal Rupiah.
- **Hierarchy:**
  - **Hero Net Worth:** `clamp(2.25rem, 4.5vw, 3.25rem)`, `font-serif`, `tracking-[-0.02em]`.
  - **Section Heading (H1):** `28px–32px`, `font-serif`, `tracking-[-0.01em]`.
  - **Subsection (H2):** `18px–20px`, `font-serif`.
  - **Body / Ledger Item:** `14px`, `font-sans`, `font-medium` / `font-normal`.
  - **Caption / Meta:** `12px`, `text-arta-muted`.

---

## 3. LAYOUT, DEPTH & NAVIGATION (ALTERNATIVE C)

1. **Luxury Surface Depth:** Kartu menggunakan `rounded-lux` (`20px`), `rounded-wallet` (`14px`), `rounded-card` (`16px`), `rounded-control` (`10px`), dan `--shadow-lux` (`shadow-lux`) dengan border tipis `border-arta-border`.
2. **Dark Mode Account Card Elevation:** Kartu rekening aktif pada Dark Mode menggunakan `bg-arta-elevated border border-arta-fg/20 border-l-2 border-l-arta-fg` (menghindari glare solid `#F5F5F5`).
3. **Desktop ≥1024px — sidebar, bukan dock:** Gunakan kolom navigasi 248px (72px saat diciutkan) di kiri dan `minmax(0,1fr)` untuk konten. Sidebar menempel di atas, tinggi `100dvh`, scroll independen. Wordmark `Arta.` memakai Instrument Serif 28px; subtitle `Personal Wealth & Cash Flow`. Label menu Plus Jakarta Sans 14px, ikon Lucide 18px, target klik minimal 44px. Kelompok Utama: Beranda, Transaksi, Dompet & Rekening; Perencanaan: Anggaran Bulanan, Target Tabungan, Tagihan & Cicilan, Rencana Hadiah; Laporan: Analitik, Arsip Bulanan. Pengaturan dan Keluar di bawah. Gunakan surface dan border tema; item aktif memakai elevated surface + penanda tepi dan `aria-current="page"`. Mode ikon tetap memiliki accessible name dan tooltip pada hover/focus, tidak terpotong scroll container. Tombol collapse memakai `aria-expanded`; simpan preferensi lokal, hormati reduced motion. Top bar tunggal memuat judul halaman, privasi, tema, dan `+ Catat / Transfer`. Pilih jumlah kolom dashboard berdasarkan lebar **konten**, bukan layar; pada 1024px gunakan susunan vertikal bila grafik dan rekening tidak muat. Di bawah breakpoint ini jangan render navigasi desktop yang bisa difokuskan; header, dock, sheet dan safe area lama tetap berlaku. Untuk nominal hero ekstrem, izinkan wrap lokal dengan `min-width:0` dan `overflow-wrap:anywhere` tanpa ellipsis, perubahan nilai atau perubahan mask privasi.
4. **Mobile Navigation:** **Mobile Floating Pill Dock** (`rounded-full bg-arta-primary text-arta-primary-fg`) di bagian bawah layar dengan clearance `pb-[calc(9rem+env(safe-area-inset-bottom))]`.

---

## 4. COMPONENT & PAGE REDESIGN GUIDELINES

- **AuthPage (Login & Register):** Editorial monochrome layout dengan tipografi `Instrument Serif`, kartu `rounded-lux`, input ber-border `1px`, tombol solid `bg-arta-primary text-arta-primary-fg`.
- **DashboardPage (Alternative C — Luxury Minimalist):**
  - **Split Luxury Hero (`1.35fr : 1fr`):** Kiri (Net Worth `font-serif`, 3-kolom Pemasukan/Pengeluaran/Surplus Bersih, Recharts Dual-Line Spline Chart 6 bulan dengan Legend & Y-axis mulai `0`, Quick-Entry Chips + `+ Catat / Transfer`), Kanan (**Layered Wallet Stack** + **Arta Insight** kontekstual).
  - **Lower Asymmetric Grid:** `Aktivitas Terkini` & `Alokasi & Target` dengan intentional empty states.
- **Modals & Form Controls:** Select menggunakan `SelectField` (`appearance-none` + SVG chevron kanan + `pr-9`), chip 1-Tap menggunakan `flex-wrap` tanpa scrollbar horizontal, tombol aksi minimal `44px`.

---

## 5. DATA VISUALIZATION & REAL-TIME SAVINGS PROGRESS SPECIFICATION

### 5.1 Distribusi Kategori Pengeluaran — Donut Chart (`AnalyticsPage.tsx`)
- **Palet Kategorikal Muted (Konsisten & Deterministik per Nama Kategori):**
  - Gunakan palet muted elegan (bukan hitam/abu-abu monochrome dan bukan neon):
    1. Sage Green `#648C78`
    2. Dusty Blue `#7494B8`
    3. Muted Gold `#D5A45F`
    4. Lavender `#A18BB9`
    5. Dusty Rose `#CB8580`
    6. Terracotta `#C18B72`
    7. Muted Teal `#609B9B`
    8. Soft Indigo `#8186B5`
  - **Konsistensi Warna:** Pemetaan warna **harus deterministik berdasarkan nama kategori** (e.g. `getCategoryColor(categoryName)` berbasis daftar kategori baku + hash stabil untuk kategori kustom pengguna) sehingga warna kategori **tidak berubah** ketika nominal atau urutan pengeluaran berubah.
- **Geometri & Komposisi:**
  - Donut chart (`innerRadius="62%"`, `outerRadius="86%"`, `paddingAngle={3}`, `cornerRadius={4}`, `stroke="none"`), dengan **Total Pengeluaran** di tengah donut (label kecil `"Total Pengeluaran"` + nominal `.font-numeric` yang mematuhi `privacyMode`).
  - Animasi transisi halus (`animationDuration={400}`), responsif di desktop & mobile.
  - **Legend & Rincian:** Tampilkan legend berwarna + nominal + persentase per kategori (juga mematuhi `privacyMode`). Tooltip interaktif saat hover/tap menampilkan nama kategori, nominal Rupiah penuh, dan persentase.

### 5.2 Tren Arus Kas (6 Bulan Terakhir) — Dual-Line Spline Area Chart (`AnalyticsPage.tsx`)
- **Tipe Grafik:** Ganti `BarChart` dengan Recharts **`AreaChart`** (Dual-Line Spline Area Chart) menggunakan `buildSixMonthSeries()` (6 bulan kalender penuh berurutan, label ringkas `Jul`, `Agu`, `Sep`, `Okt`, `Nov`, `Des`, bulan tanpa transaksi = `0`, dan **mengecualikan transaksi `Transfer`**).
- **Visual Treatment:**
  - **Pemasukan:** Garis smooth `type="monotone"`, stroke **`#648C78`** (Sage Green), `strokeWidth={2.5}`, gradient area fill transparan (`stopOpacity={0.22}` $\rightarrow$ `0`), dot minimalis (`r: 3`, `activeDot: { r: 5 }`).
  - **Pengeluaran:** Garis smooth `type="monotone"`, stroke **`#CB8580`** (Dusty Rose / Muted Red), `strokeWidth={2.5}`, gradient area fill transparan (`stopOpacity={0.18}` $\rightarrow$ `0`), dot minimalis (`r: 3`, `activeDot: { r: 5 }`).
  - **Prevent Negative Spline Overshoot:** Gunakan `type="monotone"` (bukan `natural`/`basis`) agar kurva tidak pernah melengkung di bawah `0` saat melewati bulan bernilai nol.
  - **Axes, Grid & Legend:** Sumbu-Y dimulai dari `0` (`domain={[0, 'auto']}`) dengan format Rupiah ringkas (`0`, `500rb`, `1,2jt`), grid lines horizontal tipis (`strokeOpacity={0.45}`, `vertical={false}`), legend eksplisit Pemasukan (`#648C78`) & Pengeluaran (`#CB8580`), dan tooltip Rupiah lengkap yang mematuhi `privacyMode`.

### 5.3 Real-Time Savings Progress Preview (`GoalsPage.tsx` — Modal Setor & Tarik)
- **Input Formatting & Mobile Ergonomics:**
  - Hilangkan spinner HTML `<input type="number">`, gunakan `inputMode="numeric"` untuk keypad angka mobile dan format pemisah ribuan otomatis (`1.000.000`) saat mengetik.
- **Segmented Horizontal Progress Bar (Tinggi `10px–12px` / `h-2.5`–`h-3`, `rounded-full`, `transition-all duration-200`):**
  - **Modal Setor (3 segmen, total visual max `100%`):**
    1. `bg-arta-fg` (hitam/foreground tema): Progress tabungan saat ini.
    2. `bg-[#648C78]` (muted green): Tambahan progress dari nominal setoran (`+X,XX%`).
    3. `bg-arta-elevated` (neutral grey): Sisa target yang belum tercapai.
  - **Modal Tarik (3 segmen):**
    1. `bg-arta-fg` (foreground tema): Saldo tabungan yang akan tersisa setelah penarikan.
    2. `bg-[#CB8580]` (muted red): Bagian progress yang akan berkurang (`-X,XX%`).
    3. `bg-arta-elevated` (neutral grey): Sisa target yang belum tercapai.
- **Hierarki Informasi Preview:**
  - **Header Bar:** Persentase awal $\rightarrow$ estimasi persentase baru (e.g., `67,18% → 78,29%`) dan delta poin persentase berwarna `#648C78` (`+11,11%`) atau `#CB8580` (`-11,11%`).
  - **State Tercapai (`>= 100%` pada Setor):** Badge/indikator `"Target tercapai!"` berwarna `#648C78`; panjang bar visual di-clamp ke `100%`, namun persentase aktual (mis. `112,50%`) dan nominal kelebihan tetap ditampilkan jujur.
  - **Footer Bar & Legend Ringkas:** Nominal tabungan baru / target (e.g., `Rp2.113.729 / Rp2.700.000`), sisa target (`Sisa: Rp586.271`), serta legend kecil 3 titik untuk membedakan saldo awal/tersisa, perubahan, dan sisa target. Seluruh angka mematuhi `privacyMode`.
  - **Validasi:** Input kosong/nol/negatif, saldo rekening sumber kurang (Setor), penarikan melebihi `saved_amount` (Tarik), dan target `0` ditangani aman tanpa `NaN`/`Infinity` dan tanpa request Supabase selama mengetik.
