export type AccountType =
  | 'bank'
  | 'cash'
  | 'ewallet'
  | 'savings'
  | 'investment'
  | 'deposit'
  | 'credit_card'
  | 'other';

export interface Account {
  id: string;
  user_id: string;
  name: string;
  account_type: AccountType;
  custom_type_label?: string | null;
  institution_name?: string | null;
  initial_balance: number;
  initial_balance_date: string;
  currency: string;
  icon: string;
  color: string;
  notes?: string | null;
  include_in_net_worth: boolean;
  is_liability: boolean;
  is_archived: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: number;
  user_id: string;
  type: TransactionType;
  description: string | null;
  amount: number;
  account: string;
  category: string;
  transaction_date: string;
  created_at: string;
}

export interface Budget {
  id: number;
  user_id: string;
  category: string;
  budget_limit: number;
  period: string;
  created_at: string;
}

export interface Goal {
  id: number;
  user_id: string;
  name: string;
  target_amount: number;
  saved_amount: number;
  account: string | null;
  category: string | null;
  target_date: string | null;
  created_at: string;
}

export interface GiftItem {
  id: string;
  user_id: string;
  gift_name: string;
  amount: number;
  category: string | null;
  event_date: string | null;
  status: 'Belum Dibeli' | 'Sudah Dibeli';
  note: string | null;
  created_at: string;
}

export interface PaymentReminder {
  id: string;
  user_id: string;
  title: string;
  total_amount: number | null;
  paid_amount: number;
  due_date: string;
  category: string | null;
  is_recurring: boolean | null;
  monthly_amount: number | null;
  tenor_bulan: number | null;
  note: string | null;
  created_at: string;
}
