import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadFinancialContext } from './financialContext.js';

const accounts = [{ id: 'a1', name: 'Bank', account_type: 'cash', initial_balance: 1000, initial_balance_date: '2026-01-01', currency: 'IDR', include_in_net_worth: true, is_liability: false, is_archived: false }];
const transactions = [
  { id: 't1', type: 'income', description: 'Salary', amount: 500, account: 'Bank', category: 'Salary', transaction_date: '2026-11-10', created_at: '2026-11-10' },
  { id: 't2', type: 'expense', description: 'Rent', amount: 100, account: 'Bank', category: 'Housing', transaction_date: '2026-11-12', created_at: '2026-11-12' },
  { id: 't3', type: 'income', description: 'Salary', amount: 600, account: 'Bank', category: 'Salary', transaction_date: '2026-12-01', created_at: '2026-12-01' },
  { id: 't4', type: 'expense', description: 'Food', amount: 150, account: 'Bank', category: 'Food', transaction_date: '2026-12-02', created_at: '2026-12-02' },
  { id: 't5', type: 'expense', description: 'Transfer', amount: 200, account: 'Bank', category: 'Transfer', transaction_date: '2026-12-03', created_at: '2026-12-03' },
];

const response = (value: unknown) => new Response(JSON.stringify(value), { status: 200 });

afterEach(() => vi.unstubAllGlobals());

describe('loadFinancialContext', () => {
  it('uses deterministic ledger values, excludes transfers, compares periods, and scopes every read', async () => {
    const fetchMock = vi.fn(async (input: string, init?: RequestInit) => {
      const url = new URL(input);
      expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer user-token');
      expect(url.searchParams.get('user_id')).toBe('eq.user-1');
      if (url.pathname.endsWith('/accounts')) return response(accounts);
      if (url.pathname.endsWith('/transactions')) {
        const query = url.search;
        if (query.includes('gte.2026-12-01')) return response(transactions.filter((tx) => tx.transaction_date.startsWith('2026-12')));
        if (query.includes('gte.2026-11-01')) return response(transactions.filter((tx) => tx.transaction_date.startsWith('2026-11')));
        return response(transactions);
      }
      if (url.pathname.endsWith('/budgets')) return response([{ category: 'Food', budget_limit: 200, period: '2026-12' }]);
      if (url.pathname.endsWith('/goals')) return response([{ name: 'Emergency', target_amount: 1000, saved_amount: 250, target_date: '2027-12-31' }]);
      return response([{ title: 'Electricity', total_amount: 75, paid_amount: 0, due_date: '2099-01-01', monthly_amount: 75 }]);
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await loadFinancialContext({
      supabaseUrl: 'https://example.supabase.co',
      anonKey: 'anon-key',
      token: 'user-token',
      userId: 'user-1',
      period: '2026-12',
    });

    expect(result.income).toBe(600);
    expect(result.expense).toBe(150);
    expect(result.surplus).toBe(450);
    expect(result.liquidBalance).toBe(1650);
    expect(result.spendingByCategory).toEqual([{ category: 'Food', amount: 150 }]);
    expect(result.budgets).toEqual([{ category: 'Food', limit: 200, spent: 150 }]);
    expect(result.goals[0]).toMatchObject({ name: 'Emergency', target: 1000, saved: 250, remaining: 750 });
    expect(result.comparison).toEqual({ period: '2026-11', income: 500, expense: 100, surplus: 400 });
    expect(result.upcomingReminders[0]).toMatchObject({ title: 'Electricity', amount: 75 });
    expect(fetchMock).toHaveBeenCalledTimes(7);
  });
});
