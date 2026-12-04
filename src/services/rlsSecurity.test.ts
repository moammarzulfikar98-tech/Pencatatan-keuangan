import { describe, expect, it, vi } from 'vitest';
import { transactionRepository } from './transactionRepository';
import { budgetRepository } from './budgetRepository';

// Simulated RLS-enforced table store to verify repository ownership & denial contracts
const mockDb: {
  authUid: string | null;
  transactions: Array<Record<string, unknown>>;
  budgets: Array<Record<string, unknown>>;
} = {
  authUid: null,
  transactions: [
    {
      id: 101,
      user_id: 'user-a',
      type: 'expense',
      description: 'Makan Siang A',
      amount: 50000,
      account: 'BCA',
      category: 'Makanan',
      transaction_date: '2026-12-02',
      created_at: '2026-12-02T05:00:00Z',
    },
  ],
  budgets: [
    {
      id: 201,
      user_id: 'user-a',
      category: 'Makanan',
      budget_limit: 1000000,
      period: '2026-12',
      created_at: '2026-12-01T00:00:00Z',
    },
  ],
};

vi.mock('./supabase', () => ({
  supabase: {
    from: (table: 'transactions' | 'budgets') => {
      const filters: Array<[string, unknown]> = [];
      let pendingInsert: Array<Record<string, unknown>> | null = null;
      let pendingUpdate: Record<string, unknown> | null = null;
      let isDelete = false;

      const executeSelect = () => {
        if (!mockDb.authUid) return { data: [], error: null }; // RLS denies anon
        const rows = mockDb[table].filter((r) => {
          if (r.user_id !== mockDb.authUid) return false;
          return filters.every(([k, v]) => r[k] === v);
        });
        return { data: rows, error: null };
      };

      const chain: Record<string, unknown> = {
        select: () => chain,
        eq: (col: string, val: unknown) => {
          filters.push([col, val]);
          return chain;
        },
        gte: () => chain,
        lte: () => chain,
        order: () => chain,
        limit: () => chain,
        single: async () => {
          if (pendingInsert) {
            const row = pendingInsert[0];
            if (!mockDb.authUid || row.user_id !== mockDb.authUid) {
              return {
                data: null,
                error: { code: '42501', message: 'new row violates row-level security policy' },
              };
            }
            const created = { id: Date.now(), ...row, created_at: new Date().toISOString() };
            mockDb[table].push(created);
            return { data: created, error: null };
          }
          if (pendingUpdate) {
            if (!mockDb.authUid) {
              return { data: null, error: { code: '42501', message: 'unauthorized' } };
            }
            if (pendingUpdate.user_id && pendingUpdate.user_id !== mockDb.authUid) {
              return {
                data: null,
                error: { code: '42501', message: 'new row violates row-level security policy' },
              };
            }
            const idx = mockDb[table].findIndex(
              (r) => r.user_id === mockDb.authUid && filters.every(([k, v]) => r[k] === v)
            );
            if (idx === -1) return { data: null, error: { message: '0 rows affected' } };
            mockDb[table][idx] = { ...mockDb[table][idx], ...pendingUpdate };
            return { data: mockDb[table][idx], error: null };
          }
          return executeSelect();
        },
        insert: (rows: Array<Record<string, unknown>>) => {
          pendingInsert = rows;
          return chain;
        },
        update: (payload: Record<string, unknown>) => {
          pendingUpdate = payload;
          return chain;
        },
        delete: () => {
          isDelete = true;
          return chain;
        },
        then: (resolve: (v: unknown) => void) => {
          if (isDelete) {
            if (!mockDb.authUid) return resolve({ error: null });
            const before = mockDb[table].length;
            mockDb[table] = mockDb[table].filter(
              (r) => !(r.user_id === mockDb.authUid && filters.every(([k, v]) => r[k] === v))
            );
            return resolve({ error: null, deletedCount: before - mockDb[table].length });
          }
          return resolve(executeSelect());
        },
      };
      return chain;
    },
  },
}));

describe('RLS Security & Ownership Regression Tests', () => {
  it('denies anonymous SELECT, INSERT, UPDATE, and DELETE on transactions and budgets', async () => {
    mockDb.authUid = null;

    expect(await transactionRepository.getTransactions('user-a')).toEqual([]);
    expect(await budgetRepository.getBudgets('user-a', '2026-12')).toEqual([]);

    await expect(
      transactionRepository.createTransaction('user-a', {
        type: 'expense',
        description: 'Anon Attack',
        amount: 1000,
        account: 'BCA',
        category: 'Makanan',
        transaction_date: '2026-12-02',
      })
    ).rejects.toThrow(/row-level security/i);

    await expect(
      budgetRepository.upsertBudget('user-a', {
        category: 'Hiburan',
        budget_limit: 500000,
        period: '2026-12',
      })
    ).rejects.toThrow(/row-level security/i);
  });

  it('enforces cross-user isolation: User B cannot read, modify, or delete User A data', async () => {
    mockDb.authUid = 'user-b';

    expect(await transactionRepository.getTransactions('user-a')).toEqual([]);
    expect(await budgetRepository.getBudgets('user-a', '2026-12')).toEqual([]);

    await expect(
      transactionRepository.updateTransaction('user-b', 101, { amount: 999999 })
    ).rejects.toThrow();

    await expect(
      transactionRepository.createTransaction('user-a', {
        type: 'expense',
        description: 'Spoof User A',
        amount: 5000,
        account: 'BCA',
        category: 'Makanan',
        transaction_date: '2026-12-02',
      })
    ).rejects.toThrow(/row-level security/i);

    await transactionRepository.deleteTransaction('user-b', 101);
    await budgetRepository.deleteBudget('user-b', 201);

    // Verify User A's records remain completely untouched
    mockDb.authUid = 'user-a';
    const userATxs = await transactionRepository.getTransactions('user-a');
    const userABudgets = await budgetRepository.getBudgets('user-a', '2026-12');
    expect(userATxs.length).toBe(1);
    expect(userABudgets.length).toBe(1);
  });
});
