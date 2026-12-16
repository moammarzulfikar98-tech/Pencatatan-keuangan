import { createContext, useContext, type ReactNode } from 'react';
import type { Account, Transaction } from '../../src/types/database';
import { calculateAllAccountBalances, calculateMonthlyCashflow, calculateNetWorth } from '../../src/services/ledgerEngine';

const userId = 'qa-synthetic-only';
const accounts: Account[] = [
  { id: 'qa-bca', user_id: userId, name: 'BCA', account_type: 'bank', initial_balance: 4_250_000, initial_balance_date: '2026-01-01', currency: 'IDR', icon: 'landmark', color: '#648C78', include_in_net_worth: true, is_liability: false, is_archived: false, sort_order: 0, created_at: '2026-01-01T00:00:00.000Z', updated_at: '2026-01-01T00:00:00.000Z' },
  { id: 'qa-cash', user_id: userId, name: 'Tunai', account_type: 'cash', initial_balance: 350_000, initial_balance_date: '2026-01-01', currency: 'IDR', icon: 'wallet', color: '#648C78', include_in_net_worth: true, is_liability: false, is_archived: false, sort_order: 1, created_at: '2026-01-01T00:00:00.000Z', updated_at: '2026-01-01T00:00:00.000Z' },
];
const transactions: Transaction[] = [
  { id: 9101, user_id: userId, type: 'income', description: 'Gaji', amount: 6_500_000, account: 'BCA', category: 'Gaji', transaction_date: '2026-01-15', created_at: '2026-01-15T09:00:00.000Z' },
  { id: 9102, user_id: userId, type: 'expense', description: 'Makan siang', amount: 241_000, account: 'BCA', category: 'Makanan', transaction_date: '2026-01-16', created_at: '2026-01-16T12:00:00.000Z' },
];
const value = {
  loading: false, refreshing: false, accountPersistenceMode: 'local_fallback' as const,
  accounts, transactions, budgets: [], goals: [], reminders: [], gifts: [], selectedPeriod: '2026-01', setSelectedPeriod: () => {},
  balances: calculateAllAccountBalances(accounts, transactions), netWorth: calculateNetWorth(accounts, transactions),
  cashflow: calculateMonthlyCashflow(transactions, '2026-01'), budgetStatuses: [],
  reloadAll: async () => {}, createAccount: async () => { throw new Error('mock only'); }, updateAccount: async () => { throw new Error('mock only'); }, archiveAccount: async () => {}, restoreAccount: async () => {}, deleteAccount: async () => ({ success: true }), reorderAccounts: async () => {}, adjustAccountBalance: async () => { throw new Error('mock only'); },
  createTransaction: async () => { throw new Error('mock only'); }, createTransfer: async () => {}, updateTransaction: async () => { throw new Error('mock only'); }, deleteTransaction: async () => {}, upsertBudget: async () => { throw new Error('mock only'); }, deleteBudget: async () => {}, createGoal: async () => { throw new Error('mock only'); }, depositGoal: async () => {}, withdrawGoal: async () => {}, deleteGoal: async () => {}, createReminder: async () => { throw new Error('mock only'); }, payReminder: async () => {}, deleteReminder: async () => {}, createGift: async () => { throw new Error('mock only'); }, toggleGiftStatus: async () => {}, deleteGift: async () => {},
};
const QaDataContext = createContext(value);
export function QaDataProvider({ children }: { children: ReactNode }) { return <QaDataContext.Provider value={value}>{children}</QaDataContext.Provider>; }
export function useArtaData() { return useContext(QaDataContext); }
