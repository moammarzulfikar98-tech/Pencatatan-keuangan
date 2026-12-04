# ARTA V2 — SWISS MONOCHROME DESIGN RESEARCH & LAYOUT ALTERNATIVES
**Document:** `docs/DESIGN_RESEARCH.md`  
**Author:** @web-designer (Senior UI/UX Designer & Creative Director)  
**Status:** Approved Specification  

---

## 1. DESIGN RESEARCH & INSPIRATION MATRIX

Penyusunan identitas visual Arta V2 didasarkan pada perpaduan **Swiss International Typographic Style (Josef Müller-Brockmann, Emil Ruder)** dan eksekusi platform finansial digital kontemporer bervolume tinggi (**Linear, Vercel, Stripe, Copilot Money, Wealthsimple**):

| Sumber Referensi | Prinsip Utama yang Diserap | Implementasi Nyata di Arta V2 |
|---|---|---|
| **Swiss Typographic Style** | Strict grid discipline, intentional white space, asymmetric balance, typography as visual structure. | Hirarki teks ketat dengan font `Inter` (tanpa roundedness kartun), hairline divider `1px` (#E7E5E4 / #303030) menggantikan kartu berbingkai tebal. |
| **Linear** | Unboxed UI, keyboard accessibility, subtle hover states, dark mode bernuansa charcoal/obsidian murni (bukan biru keunguan). | Navigasi sidebar monokrom minimalis, list item tanpa container card berlebih, transisi halus `150ms`. |
| **Vercel / Next.js** | Monochromatic purity, high-contrast black & white accents, zero decorative blobs. | Primary CTA menggunakan solid `#141414` (light) / `#F5F5F5` (dark), zero AI gradient washes. |
| **Copilot / Wealthsimple** | Financial clarity, large editorial numbers, tabular lining figures. | Saldo Net Worth masif sebagai focal point visual, format mata uang menggunakan font sans-serif tabular (`tnum`, `cv05`) bukan JetBrains Mono kaku. |

---

## 2. TIGA ALTERNATIF LAYOUT DASHBOARD

Sesuai instruksi, dievaluasi 3 alternatif layout dashboard monokrom:

### Alternatif A: The Editorial Broadsheet Grid (PILIHAN TERPILIH)
- **Komposisi:** Asymmetric broadsheet. Header atas menampilkan Net Worth masif dengan metrik pemasukan/pengeluaran horizontal yang dipisahkan garis vertikal tipis (*hairline rules*).
- **Struktur Konten:**
  - Kiri (65% width): Arus Kas Visual (Recharts monokrom minimalis) $\rightarrow$ Daftar Mutasi Terkini (*unboxed list* dengan hairline divider antar baris).
  - Kanan (35% width): Dompet & Rekening Aktif $\rightarrow$ Ringkasan Kuota Budget & Goals Tabungan.
- **Kelebihan:** Focal point saldo sangat kuat, menghilangkan efek "card-within-card" template AI, sangat nyaman di mata, dan ruang napas (*negative space*) proporsional.

### Alternatif B: The Split-Terminal Swiss Panel
- **Komposisi:** Dual-panel seimbang 50/50. Panel kiri menampilkan total saldo dan rincian rekening secara vertikal terstruktur, panel kanan menampilkan ledger mutasi dan visualisasi analitik.
- **Evaluasi:** Sangat fungsional untuk desktop ultrawide, namun kurang fleksibel saat ditransformasikan ke layar tablet dan mobile.

### Alternatif C: The Streamlined Ledger Flow
- **Komposisi:** Single-stream terpusat dengan drawer geser kanan untuk rincian akun dan budget.
- **Evaluasi:** Terlalu menyerupai aplikasi to-do list minimalis dan menyembunyikan status likuiditas akun di balik klik drawer tambahan.

**Keputusan Desain:** **Alternatif A (The Editorial Broadsheet Grid)** dipilih sebagai blueprint implementasi Arta V2 karena memberikan keseimbangan terbaik antara kedalaman informasi finansial, tipografi editorial yang berwibawa, dan adaptasi mobile yang sangat ergonomis.

---

## 3. CHECKLIST ANTI-AI-SLOP (STRICT AUDIT)

- [x] **Zero Sky Blue / Slate / Navy Brand Color:** Dihapus total dari palette utama.
- [x] **Zero Blurred Blobs / Glow / Glassmorphism:** Kanvas bersih dengan flat surface.
- [x] **Zero Monospace untuk Semua Angka:** Angka moneter menggunakan `Inter` tabular nums (`font-numeric font-variant-numeric: tabular-nums`).
- [x] **No Card-in-Card Syndrome:** Data mutasi dan rekening mengalir dengan hairline divider dan hover state subtil.
- [x] **Border Radius Terkontrol:** Dibatasi maksimal `8px` (controls), `12px` (containers), `16px` (modal/sheet). Tidak ada `rounded-3xl` berlebihan.
- [x] **Aksesibilitas Kontras:** Light mode `#141414` di atas `#FAFAF9` (kontras 18.2:1); Dark mode `#F5F5F5` di atas `#101010` (kontras 17.5:1).
