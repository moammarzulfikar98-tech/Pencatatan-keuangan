import type { Budget } from '@/types/database';
import type { UpsertBudgetInput } from '@/types/schemas';
import { supabase } from './supabase';

export const budgetRepository = {
  async getBudgets(userId: string, period?: string): Promise<Budget[]> {
    let query = supabase
      .from('budgets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (period) {
      query = query.eq('period', period);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Gagal memuat anggaran: ${error.message}`);
    }
    return (data ?? []) as Budget[];
  },

  async upsertBudget(userId: string, input: UpsertBudgetInput): Promise<Budget> {
    const existing = await this.getBudgets(userId, input.period);
    const match = existing.find(
      (b) => b.category.toLowerCase() === input.category.trim().toLowerCase()
    );

    if (match) {
      const { data, error } = await supabase
        .from('budgets')
        .update({ budget_limit: Number(input.budget_limit) })
        .eq('id', match.id)
        .eq('user_id', userId)
        .select()
        .single();
      if (error || !data) throw new Error(`Gagal memperbarui budget: ${error?.message}`);
      return data as Budget;
    }

    const { data, error } = await supabase
      .from('budgets')
      .insert([
        {
          user_id: userId,
          category: input.category.trim(),
          budget_limit: Number(input.budget_limit),
          period: input.period,
        },
      ])
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Gagal menyimpan budget: ${error?.message}`);
    }
    return data as Budget;
  },

  async deleteBudget(userId: string, id: number): Promise<void> {
    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw new Error(`Gagal menghapus budget: ${error.message}`);
  },
};
