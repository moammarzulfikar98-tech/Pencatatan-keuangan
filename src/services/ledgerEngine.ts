import type { Account, Budget, Goal, Transaction } from '../types/database.js';
import { addSafeFinancialAmounts, assertSafeFinancialAmount } from '../lib/utils.js';

export function isInternalLedgerMove(
  tx: Pick<Transaction, 'category' | 'description'>
): boolean {
  if (tx.category === 'Transfer') return true;
  if (
    tx.category === 'Tabungan' &&
    (tx.description?.startsWith('Setor Goal:') ||
      tx.description?.startsWith('Cairkan Goal:'))
  ) {
    return true;
  }
  return false;
}

export interface AccountBalanceSummary {
  accountName: string;
  balance: number;
  incomeTotal: number;
  expenseTotal: number;
  transactionCount: number;
}

export interface NetWorthSummary {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  totalLiquidBalance: number;
}

export interface MonthlyCashflow {
  period: string;
  income: number;
  expense: number;
  netCashflow: number;
  savingsRate: number;
}

export interface BudgetStatusItem {
  budget: Budget;
  spent: number;
  remaining: number;
  percentage: number;
  status: 'safe' | 'warning' | 'exceeded';
}

export interface ArchiveMonthlySummary {
  period: string;
  income: number;
  expense: number;
  count: number;
}

export function summarizeArchiveTransactions(
  transactions: Transaction[],
): ArchiveMonthlySummary[] {
  const map: Record<string, ArchiveMonthlySummary> = {};

  for (const tx of transactions) {
    const period = (tx.transaction_date || '').slice(0, 7);
    if (!period) continue;
    if (!map[period]) map[period] = { period, income: 0, expense: 0, count: 0 };
    map[period].count += 1;
    if (isInternalLedgerMove(tx)) continue;
    const amount = assertSafeFinancialAmount(tx.amount ?? 0);
    if (tx.type === 'income') map[period].income += amount;
    else map[period].expense += amount;
  }

  return Object.values(map).sort((a, b) => b.period.localeCompare(a.period));
}

export function calculateAccountBalance(account: Account, transactions: Transaction[]): number {
  let balance = assertSafeFinancialAmount(account.initial_balance ?? 0);
  for (const tx of transactions) {
    if (tx.account !== account.name) continue;
    const amt = assertSafeFinancialAmount(tx.amount ?? 0);
    balance = addSafeFinancialAmounts(balance, tx.type === 'income' ? amt : -amt);
  }
  return balance;
}

export function calculateAllAccountBalances(
  accounts: Account[],
  transactions: Transaction[]
): Record<string, AccountBalanceSummary> {
  const map: Record<string, AccountBalanceSummary> = {};

  for (const acc of accounts) {
    map[acc.name] = {
      accountName: acc.name,
      balance: Number(acc.initial_balance) || 0,
      incomeTotal: 0,
      expenseTotal: 0,
      transactionCount: 0,
    };
  }

  for (const tx of transactions) {
    if (!map[tx.account]) {
      map[tx.account] = {
        accountName: tx.account,
        balance: 0,
        incomeTotal: 0,
        expenseTotal: 0,
        transactionCount: 0,
      };
    }
    const amt = assertSafeFinancialAmount(tx.amount ?? 0);
    map[tx.account].transactionCount += 1;
    if (tx.type === 'income') {
      map[tx.account].balance += amt;
      map[tx.account].incomeTotal += amt;
    } else {
      map[tx.account].balance -= amt;
      map[tx.account].expenseTotal += amt;
    }
  }

  return map;
}

export function calculateNetWorth(
  accounts: Account[],
  transactions: Transaction[],
  goals: Goal[] = []
): NetWorthSummary {
  const balances = calculateAllAccountBalances(accounts, transactions);
  let totalAssets = 0;
  let totalLiabilities = 0;
  let totalLiquidBalance = 0;

  for (const acc of accounts) {
    const bal = balances[acc.name]?.balance ?? Number(acc.initial_balance) ?? 0;
    if (!acc.is_liability) {
      totalLiquidBalance += bal;
    }
    if (!acc.include_in_net_worth) continue;

    if (acc.is_liability) {
      totalLiabilities += Math.abs(bal);
    } else {
      totalAssets += bal;
    }
  }

  const totalGoalSavings = goals.reduce(
    (acc, g) => acc + Math.max(0, Number(g.saved_amount) || 0),
    0
  );
  totalAssets += totalGoalSavings;

  return {
    totalAssets,
    totalLiabilities,
    netWorth: totalAssets - totalLiabilities,
    totalLiquidBalance,
  };
}

export function calculateMonthlyCashflow(
  transactions: Transaction[],
  period: string // YYYY-MM
): MonthlyCashflow {
  let income = 0;
  let expense = 0;

  for (const tx of transactions) {
    if (!tx.transaction_date?.startsWith(period)) continue;
    // Exclude internal transfers and savings goal movements from cashflow
    if (isInternalLedgerMove(tx)) continue;
    const amt = assertSafeFinancialAmount(tx.amount ?? 0);
    if (tx.type === 'income') income += amt;
    else expense += amt;
  }

  const netCashflow = income - expense;
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;

  return {
    period,
    income,
    expense,
    netCashflow,
    savingsRate: Math.max(0, savingsRate),
  };
}

export function calculateBudgetStatus(
  budgets: Budget[],
  transactions: Transaction[],
  period: string
): BudgetStatusItem[] {
  return budgets
    .filter((b) => b.period === period)
    .map((budget) => {
      const spent = transactions
        .filter(
          (tx) =>
            tx.type === 'expense' &&
            tx.category !== 'Transfer' &&
            tx.transaction_date?.startsWith(period) &&
            tx.category.toLowerCase() === budget.category.toLowerCase()
        )
        .reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0);

      const limit = Number(budget.budget_limit) || 0;
      const remaining = limit - spent;
      const percentage = limit > 0 ? Math.round((spent / limit) * 100) : 0;
      let status: 'safe' | 'warning' | 'exceeded' = 'safe';
      if (percentage >= 100) status = 'exceeded';
      else if (percentage >= 80) status = 'warning';

      return {
        budget,
        spent,
        remaining,
        percentage,
        status,
      };
    });
}
