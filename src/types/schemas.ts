import { z } from 'zod';

export const accountTypeSchema = z.enum([
  'bank',
  'cash',
  'ewallet',
  'savings',
  'investment',
  'deposit',
  'credit_card',
  'other',
]);

export const createAccountSchema = z.object({
  name: z.string().trim().min(1, 'Nama rekening wajib diisi').max(50, 'Maksimal 50 karakter'),
  account_type: accountTypeSchema,
  custom_type_label: z.string().trim().max(40).optional().nullable(),
  institution_name: z.string().trim().max(60).optional().nullable(),
  initial_balance: z.number().finite('Saldo awal harus berupa angka valid'),
  initial_balance_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid'),
  currency: z.string().trim().min(3).max(5).default('IDR'),
  icon: z.string().trim().min(1).default('landmark'),
  color: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Warna harus format hex valid').default('#0F766E'),
  notes: z.string().trim().max(250).optional().nullable(),
  include_in_net_worth: z.boolean().default(true),
  is_liability: z.boolean().default(false),
});

export const updateAccountSchema = createAccountSchema.partial().extend({
  is_archived: z.boolean().optional(),
  sort_order: z.number().int().optional(),
});

export const createTransactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  description: z.string().trim().min(1, 'Deskripsi wajib diisi').max(160),
  amount: z.number().positive('Nominal harus lebih dari 0'),
  account: z.string().trim().min(1, 'Rekening wajib dipilih'),
  category: z.string().trim().min(1, 'Kategori wajib dipilih'),
  transaction_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid'),
});

export const createTransferSchema = z.object({
  fromAccount: z.string().trim().min(1, 'Rekening asal wajib dipilih'),
  toAccount: z.string().trim().min(1, 'Rekening tujuan wajib dipilih'),
  amount: z.number().positive('Nominal transfer harus lebih dari 0'),
  transaction_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid'),
  notes: z.string().trim().max(120).optional(),
}).refine((data) => data.fromAccount !== data.toAccount, {
  message: 'Rekening asal dan tujuan tidak boleh sama',
  path: ['toAccount'],
});

export const upsertBudgetSchema = z.object({
  category: z.string().trim().min(1, 'Kategori wajib diisi').max(50),
  budget_limit: z.number().positive('Batas anggaran harus lebih dari 0'),
  period: z.string().regex(/^\d{4}-\d{2}$/, 'Format periode harus YYYY-MM'),
});

export const createGoalSchema = z.object({
  name: z.string().trim().min(1, 'Nama target wajib diisi').max(60),
  target_amount: z.number().positive('Target nominal harus lebih dari 0'),
  account: z.string().trim().min(1, 'Rekening penampung wajib dipilih'),
  category: z.string().trim().min(1, 'Kategori wajib dipilih'),
  target_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid'),
});

export const createGiftSchema = z.object({
  gift_name: z.string().trim().min(1, 'Nama hadiah wajib diisi').max(80),
  amount: z.number().nonnegative('Nominal tidak boleh negatif'),
  category: z.string().trim().min(1).default('Lainnya'),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid'),
  status: z.enum(['Belum Dibeli', 'Sudah Dibeli']).default('Belum Dibeli'),
  note: z.string().trim().max(250).optional().default(''),
});

export const createReminderSchema = z.object({
  title: z.string().trim().min(1, 'Judul tagihan wajib diisi').max(80),
  total_amount: z.number().nonnegative().nullable().optional(),
  monthly_amount: z.number().positive('Nominal per bulan harus lebih dari 0'),
  tenor_bulan: z.number().int().nonnegative().nullable().optional(),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid'),
  category: z.string().trim().min(1).default('Tagihan'),
  is_recurring: z.boolean().default(true),
  note: z.string().trim().max(250).optional().default(''),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type CreateTransferInput = z.infer<typeof createTransferSchema>;
export type UpsertBudgetInput = z.infer<typeof upsertBudgetSchema>;
export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type CreateGiftInput = z.infer<typeof createGiftSchema>;
export type CreateReminderInput = z.infer<typeof createReminderSchema>;
export type UpdateTransactionInput = Partial<CreateTransactionInput>;
