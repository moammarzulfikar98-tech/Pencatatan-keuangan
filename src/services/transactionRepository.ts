import type { Transaction } from '@/types/database';
import type { CreateTransactionInput, CreateTransferInput } from '@/types/schemas';
import { supabase } from './supabase';
import { assertSafeFinancialAmount } from '@/lib/utils';

export interface TransactionFilter {
  startDate?: string;
  endDate?: string;
  type?: 'income' | 'expense' | 'all';
  account?: string;
  category?: string;
  search?: string;
  limit?: number;
}

const recentMutationCache = new Map<string, number>();
const DUPLICATE_WINDOW_MS = 2000;

function assertNotDuplicate(key: string) {
  const now = Date.now();
  const prev = recentMutationCache.get(key);
  if (prev && now - prev < DUPLICATE_WINDOW_MS) {
    throw new Error('Permintaan duplikat terdeteksi. Mohon tunggu sebentar.');
  }
  recentMutationCache.set(key, now);
  if (recentMutationCache.size > 50) {
    for (const [k, ts] of recentMutationCache) {
      if (now - ts >= DUPLICATE_WINDOW_MS) recentMutationCache.delete(k);
    }
  }
}

export const transactionRepository = {
  async getTransactions(userId: string, filters?: TransactionFilter): Promise<Transaction[]> {
    let query = supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (filters?.startDate) {
      query = query.gte('transaction_date', filters.startDate);
    }
    if (filters?.endDate) {
      query = query.lte('transaction_date', filters.endDate);
    }
    if (filters?.type && filters.type !== 'all') {
      query = query.eq('type', filters.type);
    }
    if (filters?.account && filters.account !== 'ALL') {
      query = query.eq('account', filters.account);
    }
    if (filters?.category && filters.category !== 'Semua') {
      query = query.eq('category', filters.category);
    }
    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Gagal memuat transaksi: ${error.message}`);
    }

    let results = (data ?? []) as Transaction[];

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      results = results.filter(
        (t) =>
          t.description?.toLowerCase().includes(q) ||
          t.category?.toLowerCase().includes(q) ||
          t.account?.toLowerCase().includes(q)
      );
    }

    return results;
  },

  async createTransaction(userId: string, input: CreateTransactionInput): Promise<Transaction> {
    const amount = assertSafeFinancialAmount(input.amount);
    const dedupKey = `tx:${userId}:${input.type}:${input.account}:${input.category}:${amount}:${input.description}:${input.transaction_date}`;
    assertNotDuplicate(dedupKey);

    const { data, error } = await supabase
      .from('transactions')
      .insert([
        {
          user_id: userId,
          type: input.type,
          description: input.description,
          amount,
          account: input.account,
          category: input.category,
          transaction_date: input.transaction_date,
        },
      ])
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Gagal menyimpan transaksi: ${error?.message}`);
    }

    return data as Transaction;
  },

  async createTransfer(
    userId: string,
    input: CreateTransferInput
  ): Promise<{ expense: Transaction; income: Transaction }> {
    if (input.fromAccount === input.toAccount) {
      throw new Error('Rekening asal dan tujuan tidak boleh sama');
    }
    const amt = assertSafeFinancialAmount(input.amount);
    if (amt <= 0) {
      throw new Error('Nominal transfer harus lebih dari 0');
    }
    const dedupKey = `trf:${userId}:${input.fromAccount}:${input.toAccount}:${amt}:${input.transaction_date}`;
    assertNotDuplicate(dedupKey);

    const { data, error } = await supabase
      .from('transactions')
      .insert([
        {
          user_id: userId,
          type: 'expense',
          description: `Transfer ke ${input.toAccount}${input.notes ? ` (${input.notes})` : ''}`,
          amount: amt,
          account: input.fromAccount,
          category: 'Transfer',
          transaction_date: input.transaction_date,
        },
        {
          user_id: userId,
          type: 'income',
          description: `Transfer dari ${input.fromAccount}${input.notes ? ` (${input.notes})` : ''}`,
          amount: amt,
          account: input.toAccount,
          category: 'Transfer',
          transaction_date: input.transaction_date,
        },
      ])
      .select();

    if (error || !data || data.length < 2) {
      throw new Error(`Gagal memproses transfer: ${error?.message}`);
    }

    return {
      expense: data[0] as Transaction,
      income: data[1] as Transaction,
    };
  },

  async updateTransaction(
    userId: string,
    id: number,
    input: Partial<CreateTransactionInput>
  ): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .update(input)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Gagal memperbarui transaksi: ${error?.message}`);
    }

    return data as Transaction;
  },

  async deleteTransaction(userId: string, id: number): Promise<void> {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Gagal menghapus transaksi: ${error.message}`);
    }
  },
};
