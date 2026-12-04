import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type {
  Account,
  Budget,
  GiftItem,
  Goal,
  PaymentReminder,
  Transaction,
} from '@/types/database';
import type {
  CreateAccountInput,
  CreateGiftInput,
  CreateGoalInput,
  CreateReminderInput,
  CreateTransactionInput,
  CreateTransferInput,
  UpdateAccountInput,
  UpdateTransactionInput,
  UpsertBudgetInput,
} from '@/types/schemas';
import { useAuth } from './useAuth';
import { useToast } from './useToast';
import { accountRepository, type AccountPersistenceMode } from '@/services/accountRepository';
import { transactionRepository } from '@/services/transactionRepository';
import { budgetRepository } from '@/services/budgetRepository';
import { goalRepository } from '@/services/goalRepository';
import { reminderRepository } from '@/services/reminderRepository';
import { giftRepository } from '@/services/giftRepository';
import {
  calculateAccountBalance,
  calculateAllAccountBalances,
  calculateBudgetStatus,
  calculateMonthlyCashflow,
  calculateNetWorth,
  type AccountBalanceSummary,
  type BudgetStatusItem,
  type MonthlyCashflow,
  type NetWorthSummary,
} from '@/services/ledgerEngine';

interface ArtaDataContextValue {
  loading: boolean;
  refreshing: boolean;
  accountPersistenceMode: AccountPersistenceMode;
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  reminders: PaymentReminder[];
  gifts: GiftItem[];
  selectedPeriod: string;
  setSelectedPeriod: (period: string) => void;

  // Computed Financial Metrics
  balances: Record<string, AccountBalanceSummary>;
  netWorth: NetWorthSummary;
  cashflow: MonthlyCashflow;
  budgetStatuses: BudgetStatusItem[];

  // Mutations
  reloadAll: () => Promise<void>;
  createAccount: (input: CreateAccountInput) => Promise<Account>;
  updateAccount: (id: string, input: UpdateAccountInput) => Promise<Account>;
  archiveAccount: (id: string) => Promise<void>;
  restoreAccount: (id: string) => Promise<void>;
  deleteAccount: (id: string) => Promise<{ success: boolean; message?: string }>;
  reorderAccounts: (orderedIds: string[]) => Promise<void>;
  adjustAccountBalance: (
    account: Account,
    targetBalance: number,
    note?: string
  ) => Promise<Transaction>;

  createTransaction: (input: CreateTransactionInput) => Promise<Transaction>;
  createTransfer: (input: CreateTransferInput) => Promise<void>;
  updateTransaction: (id: number, input: UpdateTransactionInput) => Promise<Transaction>;
  deleteTransaction: (id: number) => Promise<void>;

  upsertBudget: (input: UpsertBudgetInput) => Promise<Budget>;
  deleteBudget: (id: number) => Promise<void>;

  createGoal: (input: CreateGoalInput) => Promise<Goal>;
  depositGoal: (goal: Goal, amount: number, accountName: string) => Promise<void>;
  withdrawGoal: (goal: Goal, amount: number, accountName: string) => Promise<void>;
  deleteGoal: (id: number) => Promise<void>;

  createReminder: (input: CreateReminderInput) => Promise<PaymentReminder>;
  payReminder: (
    reminder: PaymentReminder,
    amount: number,
    accountName: string,
    monthsPaid?: number
  ) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;

  createGift: (input: CreateGiftInput) => Promise<GiftItem>;
  toggleGiftStatus: (
    gift: GiftItem,
    status: 'Belum Dibeli' | 'Sudah Dibeli'
  ) => Promise<void>;
  deleteGift: (id: string) => Promise<void>;
}

const ArtaDataContext = createContext<ArtaDataContextValue | null>(null);

function getCurrentMonthPeriod(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function ArtaDataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accountPersistenceMode, setAccountPersistenceMode] =
    useState<AccountPersistenceMode>('local_fallback');
  const [selectedPeriod, setSelectedPeriod] = useState<string>(getCurrentMonthPeriod);

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [reminders, setReminders] = useState<PaymentReminder[]>([]);
  const [gifts, setGifts] = useState<GiftItem[]>([]);

  const loadData = useCallback(
    async (isBackground = false) => {
      if (!user) {
        setAccounts([]);
        setTransactions([]);
        setBudgets([]);
        setGoals([]);
        setReminders([]);
        setGifts([]);
        setLoading(false);
        return;
      }

      if (isBackground) setRefreshing(true);
      else setLoading(true);

      try {
        const [accs, txs, bdgs, gls, rems, gfts] = await Promise.all([
          accountRepository.getAccounts(user.id),
          transactionRepository.getTransactions(user.id),
          budgetRepository.getBudgets(user.id, selectedPeriod),
          goalRepository.getGoals(user.id),
          reminderRepository.getReminders(user.id),
          giftRepository.getGifts(user.id),
        ]);

        setAccounts(accs);
        setAccountPersistenceMode(accountRepository.getPersistenceMode());
        setTransactions(txs);
        setBudgets(bdgs);
        setGoals(gls);
        setReminders(rems);
        setGifts(gfts);
      } catch (err) {
        console.error('Failed to load Arta data:', err);
        toast('Sebagian data gagal dimuat dari server', 'error');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user, selectedPeriod, toast]
  );

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  // Computed Financial Metrics via ledgerEngine
  const balances = calculateAllAccountBalances(accounts, transactions);
  const netWorth = calculateNetWorth(accounts, transactions, goals);
  const cashflow = calculateMonthlyCashflow(transactions, selectedPeriod);
  const budgetStatuses = calculateBudgetStatus(budgets, transactions, selectedPeriod);

  // Mutations
  const reloadAll = async () => {
    await loadData(true);
  };

  const createAccount = async (input: CreateAccountInput) => {
    if (!user) throw new Error('Unauthenticated');
    const created = await accountRepository.createAccount(user.id, input);
    setAccounts((prev) => [...prev, created]);
    toast(`Rekening ${created.name} berhasil dibuat`, 'success');
    return created;
  };

  const updateAccount = async (id: string, input: UpdateAccountInput) => {
    if (!user) throw new Error('Unauthenticated');
    const prevAccount = accounts.find((a) => a.id === id);
    const updated = await accountRepository.updateAccount(user.id, id, input);
    setAccounts((prev) => prev.map((a) => (a.id === id ? updated : a)));
    if (prevAccount && prevAccount.name !== updated.name) {
      setTransactions((prev) =>
        prev.map((t) => (t.account === prevAccount.name ? { ...t, account: updated.name } : t))
      );
      setGoals((prev) =>
        prev.map((g) => (g.account === prevAccount.name ? { ...g, account: updated.name } : g))
      );
    }
    toast(`Rekening ${updated.name} diperbarui`, 'success');
    return updated;
  };

  const archiveAccount = async (id: string) => {
    if (!user) throw new Error('Unauthenticated');
    await accountRepository.archiveAccount(user.id, id);
    setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, is_archived: true } : a)));
    toast('Rekening berhasil diarsipkan', 'info');
  };

  const restoreAccount = async (id: string) => {
    if (!user) throw new Error('Unauthenticated');
    await accountRepository.restoreAccount(user.id, id);
    setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, is_archived: false } : a)));
    toast('Rekening berhasil dipulihkan', 'success');
  };

  const deleteAccount = async (id: string) => {
    if (!user) throw new Error('Unauthenticated');
    const res = await accountRepository.deleteAccount(user.id, id);
    if (res.success) {
      setAccounts((prev) => prev.filter((a) => a.id !== id));
      toast('Rekening berhasil dihapus', 'success');
    } else {
      toast(res.message || 'Gagal menghapus rekening', 'error');
    }
    return res;
  };

  const reorderAccounts = async (orderedIds: string[]) => {
    if (!user) throw new Error('Unauthenticated');
    await accountRepository.reorderAccounts(user.id, orderedIds);
    setAccounts((prev) => {
      const map = new Map(prev.map((a) => [a.id, a]));
      return orderedIds.map((id, index) => ({
        ...(map.get(id) || ({} as Account)),
        sort_order: index + 1,
      }));
    });
  };

  const adjustAccountBalance = async (
    account: Account,
    targetBalance: number,
    note?: string
  ) => {
    if (!user) throw new Error('Unauthenticated');
    const current = calculateAccountBalance(account, transactions);
    const delta = targetBalance - current;
    if (delta === 0) {
      toast('Saldo akun sudah sesuai dengan target', 'info');
      throw new Error('Delta saldo 0');
    }

    const tx = await transactionRepository.createTransaction(user.id, {
      type: delta > 0 ? 'income' : 'expense',
      amount: Math.abs(delta),
      account: account.name,
      category: 'Penyesuaian Saldo',
      description: note || `Penyesuaian Saldo ${account.name}`,
      transaction_date: new Date().toISOString().split('T')[0],
    });

    setTransactions((prev) => [tx, ...prev]);
    toast(`Saldo ${account.name} berhasil disesuaikan`, 'success');
    return tx;
  };

  const createTransaction = async (input: CreateTransactionInput) => {
    if (!user) throw new Error('Unauthenticated');
    const tx = await transactionRepository.createTransaction(user.id, input);
    setTransactions((prev) => [tx, ...prev]);
    toast('Transaksi berhasil dicatat', 'success');
    return tx;
  };

  const createTransfer = async (input: CreateTransferInput) => {
    if (!user) throw new Error('Unauthenticated');
    const { expense, income } = await transactionRepository.createTransfer(user.id, input);
    setTransactions((prev) => [expense, income, ...prev]);
    toast('Transfer dana antar rekening berhasil', 'success');
  };

  const updateTransaction = async (id: number, input: UpdateTransactionInput) => {
    if (!user) throw new Error('Unauthenticated');
    const updated = await transactionRepository.updateTransaction(user.id, id, input);
    setTransactions((prev) => prev.map((t) => (t.id === id ? updated : t)));
    toast('Transaksi berhasil diperbarui', 'success');
    return updated;
  };

  const deleteTransaction = async (id: number) => {
    if (!user) throw new Error('Unauthenticated');
    await transactionRepository.deleteTransaction(user.id, id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    toast('Transaksi berhasil dihapus', 'info');
  };

  const upsertBudget = async (input: UpsertBudgetInput) => {
    if (!user) throw new Error('Unauthenticated');
    const bdg = await budgetRepository.upsertBudget(user.id, input);
    setBudgets((prev) => {
      const filtered = prev.filter(
        (b) => !(b.category === bdg.category && b.period === bdg.period)
      );
      return [...filtered, bdg];
    });
    toast(`Budget kategori ${bdg.category} berhasil disimpan`, 'success');
    return bdg;
  };

  const deleteBudget = async (id: number) => {
    if (!user) throw new Error('Unauthenticated');
    await budgetRepository.deleteBudget(user.id, id);
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    toast('Budget berhasil dihapus', 'info');
  };

  const createGoal = async (input: CreateGoalInput) => {
    if (!user) throw new Error('Unauthenticated');
    const gl = await goalRepository.createGoal(user.id, input);
    setGoals((prev) => [gl, ...prev]);
    toast(`Target ${gl.name} berhasil dibuat`, 'success');
    return gl;
  };

  const depositGoal = async (goal: Goal, amount: number, accountName: string) => {
    if (!user) throw new Error('Unauthenticated');
    const updated = await goalRepository.depositGoal(user.id, goal, amount, accountName);
    setGoals((prev) => prev.map((g) => (g.id === goal.id ? updated : g)));
    await loadData(true);
    toast(`Setoran tabungan ${goal.name} berhasil`, 'success');
  };

  const withdrawGoal = async (goal: Goal, amount: number, accountName: string) => {
    if (!user) throw new Error('Unauthenticated');
    const updated = await goalRepository.withdrawGoal(user.id, goal, amount, accountName);
    setGoals((prev) => prev.map((g) => (g.id === goal.id ? updated : g)));
    await loadData(true);
    toast(`Penarikan dana ${goal.name} berhasil`, 'success');
  };

  const deleteGoal = async (id: number) => {
    if (!user) throw new Error('Unauthenticated');
    await goalRepository.deleteGoal(user.id, id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
    toast('Target tabungan dihapus', 'info');
  };

  const createReminder = async (input: CreateReminderInput) => {
    if (!user) throw new Error('Unauthenticated');
    const rem = await reminderRepository.createReminder(user.id, input);
    setReminders((prev) => [...prev, rem]);
    toast(`Tagihan ${rem.title} berhasil disimpan`, 'success');
    return rem;
  };

  const payReminder = async (
    reminder: PaymentReminder,
    amount: number,
    accountName: string,
    monthsPaid: number = 1
  ) => {
    if (!user) throw new Error('Unauthenticated');
    const updated = await reminderRepository.payReminder(
      user.id,
      reminder,
      amount,
      accountName,
      monthsPaid
    );
    setReminders((prev) => prev.map((r) => (r.id === reminder.id ? updated : r)));
    await loadData(true);
    toast(`Pembayaran tagihan ${reminder.title} berhasil dicatat`, 'success');
  };

  const deleteReminder = async (id: string) => {
    if (!user) throw new Error('Unauthenticated');
    await reminderRepository.deleteReminder(user.id, id);
    setReminders((prev) => prev.filter((r) => r.id !== id));
    toast('Tagihan berhasil dihapus', 'info');
  };

  const createGift = async (input: CreateGiftInput) => {
    if (!user) throw new Error('Unauthenticated');
    const g = await giftRepository.createGift(user.id, input);
    setGifts((prev) => [g, ...prev]);
    toast(`Rencana hadiah ${g.gift_name} berhasil dicatat`, 'success');
    return g;
  };

  const toggleGiftStatus = async (
    gift: GiftItem,
    status: 'Belum Dibeli' | 'Sudah Dibeli'
  ) => {
    if (!user) throw new Error('Unauthenticated');
    const updated = await giftRepository.toggleGiftStatus(user.id, gift.id, status);
    setGifts((prev) => prev.map((g) => (g.id === gift.id ? updated : g)));
    toast(`Status hadiah diperbarui`, 'success');
  };

  const deleteGift = async (id: string) => {
    if (!user) throw new Error('Unauthenticated');
    await giftRepository.deleteGift(user.id, id);
    setGifts((prev) => prev.filter((g) => g.id !== id));
    toast('Hadiah berhasil dihapus', 'info');
  };

  return (
    <ArtaDataContext.Provider
      value={{
        loading,
        refreshing,
        accountPersistenceMode,
        accounts,
        transactions,
        budgets,
        goals,
        reminders,
        gifts,
        selectedPeriod,
        setSelectedPeriod,
        balances,
        netWorth,
        cashflow,
        budgetStatuses,
        reloadAll,
        createAccount,
        updateAccount,
        archiveAccount,
        restoreAccount,
        deleteAccount,
        reorderAccounts,
        adjustAccountBalance,
        createTransaction,
        createTransfer,
        updateTransaction,
        deleteTransaction,
        upsertBudget,
        deleteBudget,
        createGoal,
        depositGoal,
        withdrawGoal,
        deleteGoal,
        createReminder,
        payReminder,
        deleteReminder,
        createGift,
        toggleGiftStatus,
        deleteGift,
      }}
    >
      {children}
    </ArtaDataContext.Provider>
  );
}

export function useArtaData() {
  const ctx = useContext(ArtaDataContext);
  if (!ctx) throw new Error('useArtaData must be used inside ArtaDataProvider');
  return ctx;
}
