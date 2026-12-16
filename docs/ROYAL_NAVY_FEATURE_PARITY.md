# Royal Navy Android Feature Parity Matrix

Status: accepted Royal Navy release v2.9.0, build `20905`, source commit `2ca5bede409e301b8f00280a9c3ffc0ba3e33802`.

| Android surface | Production component | Required preserved behavior | Handler/state evidence | Royal Navy status |
|---|---|---|---|---|
| Auth | `MobileAuthPage` | Login/register, validation, password visibility, stable CTA, theme | `useAuth`, existing auth handlers | Accepted in device build 20905 |
| Dashboard | `MobileDashboardPage` | Net worth, income/expense, quick actions, accounts, recent transactions, privacy | `useArtaData`, `onNavigate`, `onOpenQuickEntry` | Hero/page composition applied; page QA pending |
| Transactions | `MobileTransactionsPage` | Search/filter, grouped rows, edit/delete, privacy, exact amount disclosure | `deleteTransaction`, edit flow, `MobileMoney` | Dedicated screen; Royal page review pending |
| Transaction entry | `MobileTransactionEntry` | Expense/income/transfer tabs, account pickers, category, date, note, presets, validation, safe save | `createTransaction`, `createTransfer`, tab state | Dedicated screen; historical tab fix must remain |
| Accounts | `MobileAccountsPage` | Liquidity hero, account count, active rows, type icons, balance, add/edit/archive/adjust, transfer | account repository handlers, `MobileMoney` | `light-accounts.png` composition; synthetic render inspected 390×844, no visible clipping |
| Analytics | `MobileAnalyticsPage` | Actual 6-month series, income/expense, surplus/deficit, savings rate, categories, privacy | `useArtaData`, `buildSixMonthSeries` | Synthetic render inspected 390×844; green/red series verified by computed style, no horizontal overflow |
| Goals | `MobileGoalsPage` | Create, deposit, withdraw, delete, progress, exact amounts, account picker | `createGoal`, `depositGoal`, `withdrawGoal`, `deleteGoal`, `MobileAccountPicker` | Secondary Royal composition applied |
| Budget | `MobileBudgetsPage` | Period, totals, category progress, create/delete | `upsertBudget`, `deleteBudget` | Secondary Royal composition applied |
| Bills/installments | `MobileBillsPage`/`MobileRemindersPage` | Create, tenor, total obligation, payment, account picker, progress, delete, recurring distinction | `createReminder`, `payReminder`, `MobileAccountPicker` | Secondary Royal composition applied |
| Gifts | `MobileGiftsPage` | Create, status toggle, delete, amount privacy | `createGift`, `toggleGiftStatus`, `deleteGift` | Secondary Royal composition applied |
| Archive | `MobileArchivePage` | Monthly summaries, income/expense/net, detail sheet, transfer/goal exclusion | `useArtaData`, existing ledger-derived data | Secondary Royal composition applied |
| Settings | `MobileSettingsPage` | Profile, appearance, privacy, AI consent, export/backup, sign-out | `writeAIConsent`, theme/privacy handlers, `signOut` | Secondary Royal composition applied |
| Menu/navigation | `MobileAppShell` | 5 destinations, feature access, safe-area, back behavior, AI clearance | `onNavigate`, Capacitor back listener | Royal dock applied; interaction QA pending |
| Arta AI | `ArtaChat` | Floating launcher, popup, consent, Privacy Mode, quota, retry, back dismissal, real API | existing `ArtaChat`, `/api/chat` | Royal styling review pending; no prototype simulation allowed |

## Boundaries

- Web uses existing `AppShell` and monochrome tokens.
- Android uses `MobileAppShell` and scoped `.android-royal-navy` tokens.
- Prototype synthetic data, simulated auth, and simulated AI are reference-only.
- No database, ledger, authentication, provider, or production deployment changes are part of visual redesign.
- Launcher resources remain the accepted Arta resources.

## QA evidence states

- Source parity: reviewed from current route wiring and handler references.
- Unit/build: accepted source baseline recorded `61/61 PASS`; current release documentation verification remains separate from device acceptance.
- Rendered Android QA: synthetic browser evidence exists for mobile surfaces; this is not native device evidence.
- Actual device QA: Project Owner approved build `20905`.
- APK v2.9.0: accepted artifact SHA-256 `09a2a3c388bd2eb43f43f32a4f9577a8b20fae7bf1ab6cdf444b3a6c03fed8f3`; artifact publication remains a back-dev release gate.
