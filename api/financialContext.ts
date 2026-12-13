import type { Account, Budget, Goal, PaymentReminder, Transaction } from '../src/types/database.js';
import { calculateMonthlyCashflow, calculateNetWorth, isInternalLedgerMove } from '../src/services/ledgerEngine.js';

function diagnostic(correlationId: string, stage: string, fields: Record<string, unknown> = {}) {
  console.info(JSON.stringify({ service: 'arta-ai', correlationId, stage, ...fields }));
}

function nextPeriod(period: string): string {
  const [year, month] = period.split('-').map(Number);
  return month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, '0')}-01`;
}

export async function loadFinancialContext(input: {
  supabaseUrl: string;
  anonKey: string;
  token: string;
  userId: string;
  period: string;
  correlationId?: string;
}) {
  const correlationId = input.correlationId ?? 'unknown';
  const base = input.supabaseUrl.replace(/\/$/, '');
  const bearerToken = input.token.startsWith('Bearer ') ? input.token : `Bearer ${input.token}`;
  const headers = { apikey: input.anonKey, Authorization: bearerToken };
  const userFilter = `user_id=eq.${encodeURIComponent(input.userId)}`;
  const get = async <T>(table: string, select: string, query = '', paginated = false): Promise<T[]> => {
    const pageSize = 1000;
    const maxRows = 20_000;
    const rows: T[] = [];
    for (let offset = 0; ; offset += pageSize) {
      const range = paginated ? `&limit=${pageSize}&offset=${offset}` : '&limit=1000';
      const response = await fetch(`${base}/rest/v1/${table}?select=${encodeURIComponent(select)}${query ? `&${query}` : ''}${range}`, {
        headers: { ...headers, ...(paginated ? { Range: `${offset}-${offset + pageSize - 1}` } : {}) },
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) {
        diagnostic(correlationId, table, { ok: false, status: response.status, offset });
        throw new Error(`financial_context_${table}_unavailable`);
      }
      const page = await response.json() as T[];
      rows.push(...page);
      diagnostic(correlationId, table, { ok: true, offset, count: page.length });
      if (!paginated || page.length < pageSize) return rows;
      if (rows.length >= maxRows) throw new Error('financial_context_limit_exceeded');
    }
  };

  const previousPeriod = input.period.endsWith('-01')
    ? `${Number(input.period.slice(0, 4)) - 1}-12`
    : `${input.period.slice(0, 5)}${String(Number(input.period.slice(5, 7)) - 1).padStart(2, '0')}`;
  const periodQuery = `transaction_date=gte.${encodeURIComponent(`${input.period}-01`)}&transaction_date=lt.${encodeURIComponent(nextPeriod(input.period))}`;
  const previousPeriodQuery = `transaction_date=gte.${encodeURIComponent(`${previousPeriod}-01`)}&transaction_date=lt.${encodeURIComponent(nextPeriod(previousPeriod))}`;
  const transactionSelect = 'id,type,description,amount,account,category,transaction_date,created_at';
  const [accounts, allTransactions, transactions, previousTransactions, budgets, goals, reminders] = await Promise.all([
    get<Account>('accounts', 'id,name,account_type,initial_balance,initial_balance_date,currency,include_in_net_worth,is_liability,is_archived', userFilter),
    get<Transaction>('transactions', transactionSelect, userFilter, true),
    get<Transaction>('transactions', transactionSelect, `${userFilter}&${periodQuery}`),
    get<Transaction>('transactions', transactionSelect, `${userFilter}&${previousPeriodQuery}`),
    get<Budget>('budgets', 'id,category,budget_limit,period', `${userFilter}&period=eq.${encodeURIComponent(input.period)}`),
    get<Goal>('goals', 'id,name,target_amount,saved_amount,target_date', userFilter),
    get<PaymentReminder>('payment_reminders', 'id,title,total_amount,paid_amount,due_date,monthly_amount', `${userFilter}&due_date=gte.${new Date().toISOString().slice(0, 10)}`),
  ]);
  const netWorth = calculateNetWorth(accounts, allTransactions, goals);
  const cashflow = calculateMonthlyCashflow(transactions, input.period);
  const previousCashflow = calculateMonthlyCashflow(previousTransactions, previousPeriod);
  const periodTransactions = transactions.filter((tx) => tx.transaction_date.startsWith(input.period) && !isInternalLedgerMove(tx));
  const spending = new Map<string, number>();
  for (const tx of periodTransactions) if (tx.type === 'expense') spending.set(tx.category, (spending.get(tx.category) ?? 0) + tx.amount);
  return {
    period: input.period,
    netWorth: netWorth.netWorth,
    liquidBalance: netWorth.totalLiquidBalance,
    assets: netWorth.totalAssets,
    liabilities: netWorth.totalLiabilities,
    income: cashflow.income,
    expense: cashflow.expense,
    surplus: cashflow.netCashflow,
    savingsRate: cashflow.savingsRate,
    comparison: {
      period: previousPeriod,
      income: previousCashflow.income,
      expense: previousCashflow.expense,
      surplus: previousCashflow.netCashflow,
    },
    spendingByCategory: [...spending].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount).slice(0, 12),
    budgets: budgets.map((budget) => ({ category: budget.category, limit: budget.budget_limit, spent: periodTransactions.filter((tx) => tx.type === 'expense' && tx.category === budget.category).reduce((sum, tx) => sum + tx.amount, 0) })),
    goals: goals.slice(0, 12).map((goal) => ({ name: goal.name, target: goal.target_amount, saved: goal.saved_amount, remaining: Math.max(0, goal.target_amount - goal.saved_amount) })),
    upcomingReminders: reminders.filter((reminder) => reminder.due_date >= new Date().toISOString().slice(0, 10)).slice(0, 12).map((reminder) => ({ title: reminder.title, amount: Number(reminder.total_amount ?? reminder.monthly_amount ?? 0), dueDate: reminder.due_date })),
  };
}
