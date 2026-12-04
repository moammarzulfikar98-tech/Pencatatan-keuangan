import { describe, expect, it } from 'vitest';
import {
  createAccountSchema,
  createGiftSchema,
  createGoalSchema,
  createReminderSchema,
  createTransactionSchema,
  createTransferSchema,
  upsertBudgetSchema,
} from './schemas';

describe('Zod Validation Schemas — Security & Input Integrity', () => {
  it('validates custom dynamic account payload', () => {
    const valid = createAccountSchema.safeParse({
      name: 'Bank Jago Utama',
      account_type: 'bank',
      institution_name: 'Bank Jago',
      initial_balance: 2500000,
      initial_balance_date: '2026-11-28',
      currency: 'IDR',
      icon: 'landmark',
      color: '#6366F1',
      include_in_net_worth: true,
      is_liability: false,
    });
    expect(valid.success).toBe(true);
  });

  it('rejects invalid hex color, NaN balance, and empty account name', () => {
    const invalid = createAccountSchema.safeParse({
      name: '   ',
      account_type: 'bank',
      initial_balance: Number.NaN,
      initial_balance_date: '28-11-2026',
      color: 'red',
    });
    expect(invalid.success).toBe(false);
  });

  it('rejects negative, zero, or NaN transaction amounts', () => {
    expect(
      createTransactionSchema.safeParse({
        type: 'expense',
        description: 'Kopi',
        amount: 0,
        account: 'BCA',
        category: 'Makanan',
        transaction_date: '2026-11-28',
      }).success
    ).toBe(false);

    expect(
      createTransactionSchema.safeParse({
        type: 'income',
        description: 'Gaji',
        amount: -50000,
        account: 'BCA',
        category: 'Gaji',
        transaction_date: '2026-11-28',
      }).success
    ).toBe(false);

    expect(
      createTransactionSchema.safeParse({
        type: 'income',
        description: 'Gaji',
        amount: Number.NaN,
        account: 'BCA',
        category: 'Gaji',
        transaction_date: '2026-11-28',
      }).success
    ).toBe(false);
  });

  it('prevents transfer between the exact same account', () => {
    const sameAcc = createTransferSchema.safeParse({
      fromAccount: 'BCA',
      toAccount: 'BCA',
      amount: 500000,
      transaction_date: '2026-11-28',
    });
    expect(sameAcc.success).toBe(false);
    if (!sameAcc.success) {
      expect(sameAcc.error.issues[0].message).toContain('tidak boleh sama');
    }
  });

  it('validates budget period format YYYY-MM and positive limit', () => {
    expect(
      upsertBudgetSchema.safeParse({
        category: 'Makanan',
        budget_limit: 1000000,
        period: '2026-11',
      }).success
    ).toBe(true);

    expect(
      upsertBudgetSchema.safeParse({
        category: 'Makanan',
        budget_limit: -100,
        period: 'Nov-2026',
      }).success
    ).toBe(false);
  });

  it('validates goal, gift, and reminder schemas', () => {
    expect(
      createGoalSchema.safeParse({
        name: 'Dana Darurat',
        target_amount: 10000000,
        account: 'SeaBank',
        category: 'Darurat',
        target_date: '2027-01-01',
      }).success
    ).toBe(true);

    expect(
      createGiftSchema.safeParse({
        gift_name: 'Kado Ibu',
        amount: 350000,
        category: 'Ulang Tahun',
        event_date: '2026-12-22',
        status: 'Belum Dibeli',
      }).success
    ).toBe(true);

    expect(
      createReminderSchema.safeParse({
        title: 'Internet Fiber',
        monthly_amount: 300000,
        due_date: '2026-12-05',
        category: 'Tagihan',
        is_recurring: true,
      }).success
    ).toBe(true);
  });
});
