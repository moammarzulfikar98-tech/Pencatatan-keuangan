import type { Account, Transaction } from '../../src/types/database';
import { calculateMonthlyCashflow, calculateNetWorth } from '../../src/services/ledgerEngine';

export const DASHBOARD_QA_USER = 'qa-sidebar-synthetic';
export const DASHBOARD_QA_PERIOD = '2026-01';

export const dashboardQaAccounts: Account[] = [
  {
    id: 'qa-account-bca',
    user_id: DASHBOARD_QA_USER,
    name: 'BCA',
    account_type: 'bank',
    initial_balance: 0,
    initial_balance_date: '2026-01-01',
    currency: 'IDR',
    icon: 'landmark',
    color: '#648C78',
    include_in_net_worth: true,
    is_liability: false,
    is_archived: false,
    sort_order: 0,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  },
];

export const dashboardQaTransactions: Transaction[] = [
  {
    id: 9001,
    user_id: DASHBOARD_QA_USER,
    type: 'income',
    description: 'Gaji',
    amount: 6_500_000,
    account: 'BCA',
    category: 'Gaji',
    transaction_date: '2026-01-15',
    created_at: '2026-01-15T09:00:00.000Z',
  },
  {
    id: 9002,
    user_id: DASHBOARD_QA_USER,
    type: 'expense',
    description: 'Makan',
    amount: 750_000,
    account: 'BCA',
    category: 'Makanan',
    transaction_date: '2026-01-16',
    created_at: '2026-01-16T12:00:00.000Z',
  },
];

/** Derived values consumed by the isolated screenshot harness. */
export const dashboardQaNetWorth = calculateNetWorth(dashboardQaAccounts, dashboardQaTransactions);
export const dashboardQaCashflow = calculateMonthlyCashflow(
  dashboardQaTransactions,
  DASHBOARD_QA_PERIOD
);
export const dashboardQaActivity = dashboardQaTransactions
  .slice()
  .sort((a, b) => b.transaction_date.localeCompare(a.transaction_date));

export const dashboardQaChart = [
  { period: '2025-08', label: 'Agu 25', shortMonth: 'Agu', income: 0, expense: 0 },
  { period: '2025-09', label: 'Sep 25', shortMonth: 'Sep', income: 0, expense: 0 },
  { period: '2025-10', label: 'Okt 25', shortMonth: 'Okt', income: 0, expense: 0 },
  { period: '2025-11', label: 'Nov 25', shortMonth: 'Nov', income: 0, expense: 0 },
  { period: '2025-12', label: 'Des 25', shortMonth: 'Des', income: 0, expense: 0 },
  { period: DASHBOARD_QA_PERIOD, label: 'Jan 26', shortMonth: 'Jan', income: dashboardQaCashflow.income, expense: dashboardQaCashflow.expense },
];

export const dashboardQaSummary = {
  netWorth: dashboardQaNetWorth.netWorth,
  income: dashboardQaCashflow.income,
  expense: dashboardQaCashflow.expense,
  surplus: dashboardQaCashflow.netCashflow,
  accountBalance: dashboardQaNetWorth.totalLiquidBalance,
};
