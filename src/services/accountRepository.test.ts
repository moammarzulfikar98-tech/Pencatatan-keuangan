import { beforeEach, describe, expect, it, vi } from 'vitest';
import { accountRepository } from './accountRepository';

// Mock localStorage in Node test environment
const store: Record<string, string> = {};
vi.stubGlobal('localStorage', {
  getItem: (key: string) => store[key] ?? null,
  setItem: (key: string, val: string) => {
    store[key] = val;
  },
  removeItem: (key: string) => {
    delete store[key];
  },
  clear: () => {
    for (const k of Object.keys(store)) delete store[k];
  },
});

// Mock supabase so tests run isolated without touching production
const updateCalls: Array<{ table: string; payload: unknown }> = [];
let mockCloudMode = false;
const mockCloudRows: Array<Record<string, unknown>> = [];
const rpcCalls: Array<{ fn: string; args: unknown }> = [];

vi.mock('./supabase', () => ({
  supabase: {
    rpc: async (fn: string, args: unknown) => {
      rpcCalls.push({ fn, args });
      if (!mockCloudMode) return { data: null, error: { code: 'PGRST205', message: 'Could not find the table' } };
      return { data: null, error: null };
    },
    from: (table: string) => ({
      select: (_cols?: string, opts?: { count?: string; head?: boolean }) => ({
        eq: (_col: string, val: string) => ({
          order: async () => {
            if (!mockCloudMode && table === 'accounts') {
              return { data: null, error: { code: 'PGRST205', message: 'Could not find the table' } };
            }
            if (table === 'accounts') {
              return { data: mockCloudRows.filter((r) => r.user_id === val), error: null };
            }
            return { data: [], error: null };
          },
          eq: async () =>
            opts?.head ? { count: table === 'transactions' ? 2 : 0, error: null } : { data: [], error: null },
          then: (res: (v: unknown) => void) => res({ data: [], error: null }),
        }),
      }),
      insert: (rows: Array<Record<string, unknown>>) => ({
        select: () => ({
          single: async () => {
            if (!mockCloudMode && table === 'accounts') {
              return { data: null, error: { code: 'PGRST205', message: 'Could not find the table' } };
            }
            const row = { id: `cloud_${Date.now()}`, ...rows[0] };
            mockCloudRows.push(row);
            return { data: row, error: null };
          },
        }),
      }),
      upsert: (rows: Array<Record<string, unknown>>) => ({
        select: async () => {
          for (const r of rows) {
            const exists = mockCloudRows.some(
              (c) => c.user_id === r.user_id && String(c.name).toLowerCase() === String(r.name).toLowerCase()
            );
            if (!exists) mockCloudRows.push({ id: `cloud_rec_${mockCloudRows.length + 1}`, ...r });
          }
          return { data: mockCloudRows, error: null };
        },
      }),
      update: (payload: unknown) => {
        updateCalls.push({ table, payload });
        return {
          eq: (_c1: string, idVal: string) => ({
            eq: () => ({
              select: () => ({
                single: async () => {
                  if (!mockCloudMode && table === 'accounts') {
                    return { data: null, error: { code: 'PGRST205', message: 'Could not find the table' } };
                  }
                  const idx = mockCloudRows.findIndex((r) => r.id === idVal);
                  if (idx >= 0) {
                    mockCloudRows[idx] = { ...mockCloudRows[idx], ...(payload as object) };
                    return { data: mockCloudRows[idx], error: null };
                  }
                  return { data: null, error: { message: 'not found' } };
                },
              }),
              then: (res: (v: unknown) => void) => res({ error: null }),
            }),
          }),
        };
      },
      delete: () => ({ eq: () => ({ eq: async () => ({ error: null }) }) }),
    }),
  },
}));

describe('accountRepository — Dynamic Account Isolation, Cloud Sync & Lifecycle', () => {
  beforeEach(() => {
    localStorage.clear();
    mockCloudMode = false;
    mockCloudRows.length = 0;
    updateCalls.length = 0;
    rpcCalls.length = 0;
  });

  it('does not force default bank accounts for brand-new users and isolates data per userId', async () => {
    const userA = 'user-a-uuid';
    const userB = 'user-b-uuid';

    const listA = await accountRepository.getAccounts(userA);
    expect(listA.length).toBe(0);
    expect(accountRepository.getPersistenceMode()).toBe('local_fallback');

    const createdA = await accountRepository.createAccount(userA, {
      name: 'Bank Custom Mandiri',
      account_type: 'bank',
      institution_name: 'Bank Mandiri',
      initial_balance: 5000000,
      initial_balance_date: '2026-11-28',
      currency: 'IDR',
      icon: 'landmark',
      color: '#0284C7',
      include_in_net_worth: true,
      is_liability: false,
    });

    expect(createdA.name).toBe('Bank Custom Mandiri');
    expect(createdA.user_id).toBe(userA);

    const updatedListA = await accountRepository.getAccounts(userA);
    expect(updatedListA.some((a) => a.name === 'Bank Custom Mandiri')).toBe(true);

    // User B must NOT see User A's custom account
    const listB = await accountRepository.getAccounts(userB);
    expect(listB.some((a) => a.name === 'Bank Custom Mandiri')).toBe(false);
  });

  it('supports archiving and restoring accounts without deleting them', async () => {
    const userId = 'user-archive-test';
    const acc = await accountRepository.createAccount(userId, {
      name: 'Dompet Proyek',
      account_type: 'other',
      custom_type_label: 'Kas Proyek',
      institution_name: 'Internal',
      initial_balance: 1000000,
      initial_balance_date: '2026-11-28',
      currency: 'IDR',
      icon: 'briefcase',
      color: '#0F766E',
      include_in_net_worth: true,
      is_liability: false,
    });

    await accountRepository.archiveAccount(userId, acc.id);
    let list = await accountRepository.getAccounts(userId);
    expect(list.find((a) => a.id === acc.id)?.is_archived).toBe(true);

    await accountRepository.restoreAccount(userId, acc.id);
    list = await accountRepository.getAccounts(userId);
    expect(list.find((a) => a.id === acc.id)?.is_archived).toBe(false);
  });

  it('cascades account rename to transactions and goals, and blocks physical delete when history exists', async () => {
    updateCalls.length = 0;
    const userId = 'user-rename-test';
    const acc = await accountRepository.createAccount(userId, {
      name: 'Tabungan Lama',
      account_type: 'savings',
      institution_name: 'Bank A',
      initial_balance: 0,
      initial_balance_date: '2026-11-28',
      currency: 'IDR',
      icon: 'piggy-bank',
      color: '#141414',
      include_in_net_worth: true,
      is_liability: false,
    });

    const renamed = await accountRepository.updateAccount(userId, acc.id, { name: 'Tabungan Baru' });
    expect(renamed.name).toBe('Tabungan Baru');
    expect(updateCalls.some((c) => c.table === 'transactions')).toBe(true);
    expect(updateCalls.some((c) => c.table === 'goals')).toBe(true);

    const delRes = await accountRepository.deleteAccount(userId, acc.id);
    expect(delRes.success).toBe(false);
    expect(delRes.message).toContain('Arsipkan');
  });

  it('reconciles localStorage accounts idempotently to Supabase cloud mode and invokes rename RPC', async () => {
    const userId = 'user-cloud-sync';
    await accountRepository.createAccount(userId, {
      name: 'Jago Kantong',
      account_type: 'bank',
      institution_name: 'Bank Jago',
      initial_balance: 250000,
      initial_balance_date: '2026-11-29',
      currency: 'IDR',
      icon: 'landmark',
      color: '#141414',
      include_in_net_worth: true,
      is_liability: false,
    });

    mockCloudMode = true;
    const synced1 = await accountRepository.getAccounts(userId);
    expect(accountRepository.getPersistenceMode()).toBe('supabase');
    expect(synced1.length).toBe(1);
    expect(synced1[0].name).toBe('Jago Kantong');

    const synced2 = await accountRepository.getAccounts(userId);
    expect(synced2.length).toBe(1);

    await accountRepository.updateAccount(userId, synced1[0].id, { name: 'Jago Utama' });
    expect(rpcCalls.some((r) => r.fn === 'rename_user_account')).toBe(true);
  });
});
