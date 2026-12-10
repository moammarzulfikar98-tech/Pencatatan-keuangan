import { describe, expect, it } from 'vitest';
import type { Account, Budget, Transaction } from '@/types/database';
import {
  calculateAccountBalance,
  calculateAllAccountBalances,
  calculateBudgetStatus,
  calculateMonthlyCashflow,
  calculateNetWorth,
  summarizeArchiveTransactions,
} from './ledgerEngine';

describe('ledgerEngine — Financial Business Logic', () => {
  const mockAccounts: Account[] = [
    {
      id: 'acc-1',
      user_id: 'user-1',
      name: 'BCA',
      account_type: 'bank',
      initial_balance: 5000000,
      initial_balance_date: '2026-01-01',
      currency: 'IDR',
      icon: 'landmark',
      color: '#1E4E8C',
      include_in_net_worth: true,
      is_liability: false,
      is_archived: false,
      sort_order: 1,
    },
    {
      id: 'acc-2',
      user_id: 'user-1',
      name: 'Kartu Kredit Mandiri',
      account_type: 'credit_card',
      initial_balance: 0,
      initial_balance_date: '2026-01-01',
      currency: 'IDR',
      icon: 'credit-card',
      color: '#B91C1C',
      include_in_net_worth: true,
      is_liability: true,
      is_archived: false,
      sort_order: 2,
    },
    {
      id: 'acc-3',
      user_id: 'user-1',
      name: 'Dana Titipan',
      account_type: 'savings',
      initial_balance: 1000000,
      initial_balance_date: '2026-01-01',
      currency: 'IDR',
      icon: 'users',
      color: '#6B7280',
      include_in_net_worth: false, // Excluded from net worth
      is_liability: false,
      is_archived: false,
      sort_order: 3,
    },
  ];

  const mockTransactions: Transaction[] = [
    {
      id: 1,
      user_id: 'user-1',
      type: 'income',
      description: 'Gaji Bulanan',
      amount: 10000000,
      account: 'BCA',
      category: 'Gaji',
      transaction_date: '2026-11-01',
      created_at: '2026-11-01T08:00:00Z',
    },
    {
      id: 2,
      user_id: 'user-1',
      type: 'expense',
      description: 'Belanja Supermarket',
      amount: 1500000,
      account: 'BCA',
      category: 'Belanja',
      transaction_date: '2026-11-02',
      created_at: '2026-11-02T10:00:00Z',
    },
    {
      id: 3,
      user_id: 'user-1',
      type: 'expense',
      description: 'Makan Restoran',
      amount: 300000,
      account: 'Kartu Kredit Mandiri',
      category: 'Makanan',
      transaction_date: '2026-11-05',
      created_at: '2026-11-05T12:00:00Z',
    },
    // Transfer entry pair
    {
      id: 4,
      user_id: 'user-1',
      type: 'expense',
      description: 'Transfer ke Dana Titipan',
      amount: 500000,
      account: 'BCA',
      category: 'Transfer',
      transaction_date: '2026-11-10',
      created_at: '2026-11-10T14:00:00Z',
    },
    {
      id: 5,
      user_id: 'user-1',
      type: 'income',
      description: 'Transfer dari BCA',
      amount: 500000,
      account: 'Dana Titipan',
      category: 'Transfer',
      transaction_date: '2026-11-10',
      created_at: '2026-11-10T14:00:00Z',
    },
  ];

  it('calculates single account balance accurately', () => {
    // BCA: 5.000.000 (initial) + 10.000.000 (gaji) - 1.500.000 (belanja) - 500.000 (transfer out) = 13.000.000
    const bcaBal = calculateAccountBalance(mockAccounts[0], mockTransactions);
    expect(bcaBal).toBe(13000000);

    const allBalances = calculateAllAccountBalances(mockAccounts, mockTransactions);
    expect(allBalances['BCA'].balance).toBe(13000000);
    expect(allBalances['BCA'].incomeTotal).toBe(10000000);
    expect(allBalances['BCA'].expenseTotal).toBe(2000000); // 1.5jt belanja + 500rb transfer
  });

  it('calculates liability balance as negative when expense charged', () => {
    // Kartu Kredit: 0 (initial) - 300.000 (expense) = -300.000
    const ccBal = calculateAccountBalance(mockAccounts[1], mockTransactions);
    expect(ccBal).toBe(-300000);
  });

  it('calculates net worth correctly (Assets - Liabilities, respecting include_in_net_worth)', () => {
    const summary = calculateNetWorth(mockAccounts, mockTransactions);

    // Assets included: BCA only (13.000.000). Dana Titipan is excluded.
    expect(summary.totalAssets).toBe(13000000);

    // Liabilities: Kartu Kredit (300.000)
    expect(summary.totalLiabilities).toBe(300000);

    // Net worth: 13.000.000 - 300.000 = 12.700.000
    expect(summary.netWorth).toBe(12700000);

    // Total liquid balance (all non-liability accounts: BCA 13jt + Dana Titipan 1.5jt = 14.5jt)
    expect(summary.totalLiquidBalance).toBe(14500000);
  });

  it('excludes internal transfers and goal movements from archive totals', () => {
    const summaries = summarizeArchiveTransactions([
      ...mockTransactions,
      {
        id: 101,
        user_id: 'user-1',
        type: 'expense',
        description: 'Setor Goal: Rakit PC QA',
        amount: 900000,
        account: 'BCA',
        category: 'Tabungan',
        transaction_date: '2026-11-20',
        created_at: '2026-11-20',
      },
      {
        id: 102,
        user_id: 'user-1',
        type: 'income',
        description: 'Cairkan Goal: Rakit PC QA',
        amount: 150000,
        account: 'BCA',
        category: 'Tabungan',
        transaction_date: '2026-11-21',
        created_at: '2026-11-21',
      },
    ]);

    expect(summaries).toEqual([
      { period: '2026-11', income: 10000000, expense: 1800000, count: 7 },
    ]);
  });

  it('calculates monthly cashflow and excludes internal transfers', () => {
    const cashflow = calculateMonthlyCashflow(mockTransactions, '2026-11');

    // Income: 10.000.000 (Gaji), Transfer in (500.000) excluded
    expect(cashflow.income).toBe(10000000);

    // Expense: 1.500.000 (Belanja) + 300.000 (Makanan) = 1.800.000. Transfer out (500.000) excluded
    expect(cashflow.expense).toBe(1800000);

    // Net cashflow: 10.000.000 - 1.800.000 = 8.200.000
    expect(cashflow.netCashflow).toBe(8200000);

    // Savings rate: ((10jt - 1.8jt) / 10jt) * 100 = 82%
    expect(cashflow.savingsRate).toBe(82);
  });

  it('calculates budget progress, percentage, and warning status', () => {
    const mockBudgets: Budget[] = [
      {
        id: 1,
        user_id: 'user-1',
        category: 'Belanja',
        budget_limit: 2000000,
        period: '2026-11',
        created_at: '2026-11-01',
      },
      {
        id: 2,
        user_id: 'user-1',
        category: 'Makanan',
        budget_limit: 300000,
        period: '2026-11',
        created_at: '2026-11-01',
      },
      {
        id: 3,
        user_id: 'user-1',
        category: 'Hiburan',
        budget_limit: 500000,
        period: '2026-11',
        created_at: '2026-11-01',
      },
    ];

    const statuses = calculateBudgetStatus(mockBudgets, mockTransactions, '2026-11');

    // Belanja: 1.500.000 / 2.000.000 = 75% (safe)
    const belanja = statuses.find((s) => s.budget.category === 'Belanja');
    expect(belanja?.spent).toBe(1500000);
    expect(belanja?.percentage).toBe(75);
    expect(belanja?.status).toBe('safe');

    // Makanan: 300.000 / 300.000 = 100% (exceeded)
    const makanan = statuses.find((s) => s.budget.category === 'Makanan');
    expect(makanan?.spent).toBe(300000);
    expect(makanan?.percentage).toBe(100);
    expect(makanan?.status).toBe('exceeded');

    // Hiburan: 0 / 500.000 = 0% (safe)
    const hiburan = statuses.find((s) => s.budget.category === 'Hiburan');
    expect(hiburan?.spent).toBe(0);
    expect(hiburan?.status).toBe('safe');
  });

  it('triggers budget warning at >= 80% and handles zero income without NaN', () => {
    const emptyCashflow = calculateMonthlyCashflow([], '2026-11');
    expect(emptyCashflow.income).toBe(0);
    expect(emptyCashflow.expense).toBe(0);
    expect(emptyCashflow.savingsRate).toBe(0);
    expect(Number.isNaN(emptyCashflow.savingsRate)).toBe(false);

    const warningBudgets: Budget[] = [
      {
        id: 10,
        user_id: 'user-1',
        category: 'Belanja',
        budget_limit: 1800000, // 1.500.000 / 1.800.000 = 83% -> warning
        period: '2026-11',
        created_at: '2026-11-01',
      },
    ];
    const res = calculateBudgetStatus(warningBudgets, mockTransactions, '2026-11');
    expect(res[0].percentage).toBe(83);
    expect(res[0].status).toBe('warning');
  });

  it('reverts balance impact accurately when a transaction is edited or removed', () => {
    const initialBal = calculateAccountBalance(mockAccounts[0], mockTransactions);
    expect(initialBal).toBe(13000000);

    // Simulate deleting tx id=2 (expense 1.500.000 on BCA)
    const afterDelete = mockTransactions.filter((t) => t.id !== 2);
    expect(calculateAccountBalance(mockAccounts[0], afterDelete)).toBe(14500000);

    // Simulate editing tx id=2 amount from 1.500.000 to 500.000
    const afterEdit = mockTransactions.map((t) => (t.id === 2 ? { ...t, amount: 500000 } : t));
    expect(calculateAccountBalance(mockAccounts[0], afterEdit)).toBe(14000000);
  });

  it('excludes goal deposits/withdrawals from monthly cashflow and preserves net worth without double counting (BUG-P13-02)', () => {
    const txsWithGoal: Transaction[] = [
      ...mockTransactions,
      {
        id: 101,
        user_id: 'user-1',
        type: 'expense',
        description: 'Setor Goal: Rakit PC QA',
        amount: 900000,
        account: 'BCA',
        category: 'Tabungan',
        transaction_date: '2026-11-20',
        created_at: '2026-11-20',
      },
      {
        id: 102,
        user_id: 'user-1',
        type: 'income',
        description: 'Cairkan Goal: Rakit PC QA',
        amount: 150000,
        account: 'BCA',
        category: 'Tabungan',
        transaction_date: '2026-11-21',
        created_at: '2026-11-21',
      },
    ];

    const cashflow = calculateMonthlyCashflow(txsWithGoal, '2026-11');
    expect(cashflow.income).toBe(10000000);
    expect(cashflow.expense).toBe(1800000);

    const summary = calculateNetWorth(mockAccounts, txsWithGoal, [
      {
        id: 1,
        user_id: 'user-1',
        name: 'Rakit PC QA',
        target_amount: 2700000,
        saved_amount: 750000,
        account: 'BCA',
        category: 'Elektronik',
        target_date: '2026-12-31',
        created_at: '2026-11-01',
      },
    ]);
    // BCA balance dropped by 750k (13jt -> 12.25jt), Goal saved_amount is +750k -> Net Worth stays 12.7jt
    expect(summary.totalLiquidBalance).toBe(13750000);
    expect(summary.totalAssets).toBe(13000000);
    expect(summary.netWorth).toBe(12700000);
  });
});
