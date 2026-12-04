import type { Goal } from '@/types/database';
import type { CreateGoalInput } from '@/types/schemas';
import { supabase } from './supabase';
import { transactionRepository } from './transactionRepository';

export const goalRepository = {
  async getGoals(userId: string): Promise<Goal[]> {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Gagal memuat target tabungan: ${error.message}`);
    }
    return (data ?? []) as Goal[];
  },

  async createGoal(userId: string, input: CreateGoalInput): Promise<Goal> {
    const { data, error } = await supabase
      .from('goals')
      .insert([
        {
          user_id: userId,
          name: input.name,
          target_amount: Number(input.target_amount),
          saved_amount: 0,
          account: input.account,
          category: input.category,
          target_date: input.target_date,
        },
      ])
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Gagal membuat target tabungan: ${error?.message}`);
    }
    return data as Goal;
  },

  async depositGoal(
    userId: string,
    goal: Goal,
    amount: number,
    accountName: string,
    date: string = new Date().toISOString().split('T')[0]
  ): Promise<Goal> {
    const amt = Number(amount);
    if (amt <= 0) throw new Error('Nominal setor harus lebih dari 0');

    const newSaved = (Number(goal.saved_amount) || 0) + amt;
    const { data, error } = await supabase
      .from('goals')
      .update({ saved_amount: newSaved })
      .eq('id', goal.id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Gagal memperbarui saldo goal: ${error?.message}`);
    }

    try {
      await transactionRepository.createTransaction(userId, {
        type: 'expense',
        description: `Setor Goal: ${goal.name}`,
        amount: amt,
        account: accountName,
        category: 'Tabungan',
        transaction_date: date,
      });
    } catch (txErr) {
      await supabase
        .from('goals')
        .update({ saved_amount: Number(goal.saved_amount) || 0 })
        .eq('id', goal.id)
        .eq('user_id', userId);
      throw txErr;
    }

    return data as Goal;
  },

  async withdrawGoal(
    userId: string,
    goal: Goal,
    amount: number,
    accountName: string,
    date: string = new Date().toISOString().split('T')[0]
  ): Promise<Goal> {
    const amt = Number(amount);
    if (amt <= 0) throw new Error('Nominal penarikan harus lebih dari 0');
    if ((Number(goal.saved_amount) || 0) < amt) {
      throw new Error('Saldo terkumpul pada goal tidak mencukupi');
    }

    const newSaved = (Number(goal.saved_amount) || 0) - amt;
    const { data, error } = await supabase
      .from('goals')
      .update({ saved_amount: newSaved })
      .eq('id', goal.id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Gagal mencairkan goal: ${error?.message}`);
    }

    try {
      await transactionRepository.createTransaction(userId, {
        type: 'income',
        description: `Cairkan Goal: ${goal.name}`,
        amount: amt,
        account: accountName,
        category: 'Tabungan',
        transaction_date: date,
      });
    } catch (txErr) {
      await supabase
        .from('goals')
        .update({ saved_amount: Number(goal.saved_amount) || 0 })
        .eq('id', goal.id)
        .eq('user_id', userId);
      throw txErr;
    }

    return data as Goal;
  },

  async deleteGoal(userId: string, id: number): Promise<void> {
    const { error } = await supabase
      .from('goals')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw new Error(`Gagal menghapus goal: ${error.message}`);
  },
};
