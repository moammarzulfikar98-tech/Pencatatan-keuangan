# PROJECT BRIEF: ARTA V2 — TOTAL REBUILD PERSONAL FINANCE APPLICATION

## 1. Executive Summary
- **Project Name:** Arta V2 (arta-finance-rebuild)
- **Primary Goal:** Membangun ulang aplikasi Personal Finance "Arta" dari nol dengan arsitektur modern (React, TypeScript, Tailwind CSS, Lucide, Recharts, Vite), visual identity premium minimalist fintech (kelas Revolut, Monzo, Linear, Copilot Money), dynamic user-specific accounts, dan backward compatibility penuh terhadap akun/data Supabase existing.
- **Reference URL:** `https://pencatatan-keuangan-phi.vercel.app/`
- **Core Principle:** Total Rebuild tanpa mengorbankan data akun production existing (read-only audit, zero data deletion).

## 2. Team Alignment & Ownership
- **@feature-analyst (Lead & Coordinator):** Functional audit, requirements, user stories, acceptance criteria, task board, feature parity tracking, regression gates.
- **@web-designer:** Visual identity, design system, premium minimalist fintech theme, desktop/mobile navigation ergonomics, data visualization styling, light/dark mode design tokens.
- **@front-dev:** Component implementation, state management, forms, dynamic account UI, responsive layouts, micro-interactions, client-side validation.
- **@back-dev:** Single database owner, Supabase schema audit & dynamic account compatibility, transaction ledger integrity, RLS, API contracts.

## 3. Key Findings from Audit
1. **Existing Tables (Supabase):**
   - `transactions`
   - `budgets`
   - `goals`
   - `gift_tracker`
   - `payment_reminders`
2. **Current Critical Bottleneck:**
   - Rekening akun masih hardcoded (BCA, SeaBank, Bibit, E-Wallet, Tunai) pada dropdown dan string kolom `account`.
   - Arta V2 wajib menghadirkan tabel / entitas `accounts` yang dinamis, user-specific, dan terintegrasi mulus dengan riwayat transaksi lama.
3. **Existing Live Data Preserved:**
   - Akun user: `[REDACTED_USER_EMAIL]`
   - Live data terkonfirmasi: 1 transaksi, 1 budget, 1 goal, 1 gift, 2 reminder cicilan.
   - Semua data ini wajib tampil utuh di Arta V2.
