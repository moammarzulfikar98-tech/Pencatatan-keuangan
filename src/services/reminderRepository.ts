import type { PaymentReminder } from '@/types/database';
import type { CreateReminderInput } from '@/types/schemas';
import { supabase } from './supabase';
import { transactionRepository } from './transactionRepository';

function addMonths(dateStr: string, months: number): string {
  const date = new Date(dateStr);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().split('T')[0];
}

export const reminderRepository = {
  async getReminders(userId: string): Promise<PaymentReminder[]> {
    const { data, error } = await supabase
      .from('payment_reminders')
      .select('*')
      .eq('user_id', userId)
      .order('due_date', { ascending: true });

    if (error) {
      throw new Error(`Gagal memuat tagihan & cicilan: ${error.message}`);
    }
    return (data ?? []) as PaymentReminder[];
  },

  async createReminder(userId: string, input: CreateReminderInput): Promise<PaymentReminder> {
    const { data, error } = await supabase
      .from('payment_reminders')
      .insert([
        {
          user_id: userId,
          title: input.title,
          total_amount: input.total_amount ?? Number(input.monthly_amount),
          monthly_amount: Number(input.monthly_amount),
          tenor_bulan: input.tenor_bulan ?? 0,
          due_date: input.due_date,
          category: input.category,
          is_recurring: input.is_recurring,
          paid_amount: 0,
          note: input.note ?? '',
        },
      ])
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Gagal menyimpan tagihan: ${error?.message}`);
    }
    return data as PaymentReminder;
  },

  async payReminder(
    userId: string,
    reminder: PaymentReminder,
    amount: number,
    accountName: string,
    monthsPaid: number = 1,
    date: string = new Date().toISOString().split('T')[0]
  ): Promise<PaymentReminder> {
    const amt = Number(amount);
    if (amt <= 0) throw new Error('Nominal pembayaran harus lebih dari 0');

    const newPaid = (Number(reminder.paid_amount) || 0) + amt;
    const nextDue =
      reminder.is_recurring && monthsPaid > 0
        ? addMonths(reminder.due_date, monthsPaid)
        : reminder.due_date;

    const { data, error } = await supabase
      .from('payment_reminders')
      .update({
        paid_amount: newPaid,
        due_date: nextDue,
      })
      .eq('id', reminder.id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Gagal mencatat pembayaran: ${error?.message}`);
    }

    try {
      await transactionRepository.createTransaction(userId, {
        type: 'expense',
        description: `Bayar ${reminder.title}`,
        amount: amt,
        account: accountName,
        category: 'Tagihan',
        transaction_date: date,
      });
    } catch (txErr) {
      await supabase
        .from('payment_reminders')
        .update({
          paid_amount: Number(reminder.paid_amount) || 0,
          due_date: reminder.due_date,
        })
        .eq('id', reminder.id)
        .eq('user_id', userId);
      throw txErr;
    }

    return data as PaymentReminder;
  },

  async deleteReminder(userId: string, id: string): Promise<void> {
    const { error } = await supabase
      .from('payment_reminders')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw new Error(`Gagal menghapus reminder: ${error.message}`);
  },
};
