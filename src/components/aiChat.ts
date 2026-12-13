import type { AccountBalanceSummary, BudgetStatusItem, MonthlyCashflow, NetWorthSummary } from '@/services/ledgerEngine';

export interface ArtaFinancialContext {
  period: string;
  netWorth: Pick<NetWorthSummary, 'totalAssets' | 'totalLiabilities' | 'netWorth' | 'totalLiquidBalance'>;
  cashflow: Pick<MonthlyCashflow, 'income' | 'expense' | 'netCashflow' | 'savingsRate'>;
  balances: { balance: number; incomeTotal: number; expenseTotal: number; transactionCount: number }[];
  budgets: { spent: number; remaining: number; percentage: number; status: BudgetStatusItem['status'] }[];
}

export function buildFinancialContext(input: {
  period: string;
  netWorth: NetWorthSummary;
  cashflow: MonthlyCashflow;
  balances: Record<string, AccountBalanceSummary>;
  budgetStatuses: BudgetStatusItem[];
}): ArtaFinancialContext {
  return {
    period: input.period,
    netWorth: {
      totalAssets: input.netWorth.totalAssets,
      totalLiabilities: input.netWorth.totalLiabilities,
      netWorth: input.netWorth.netWorth,
      totalLiquidBalance: input.netWorth.totalLiquidBalance,
    },
    cashflow: {
      income: input.cashflow.income,
      expense: input.cashflow.expense,
      netCashflow: input.cashflow.netCashflow,
      savingsRate: input.cashflow.savingsRate,
    },
    balances: Object.values(input.balances).map(({ balance, incomeTotal, expenseTotal, transactionCount }) => ({
      balance, incomeTotal, expenseTotal, transactionCount,
    })),
    budgets: input.budgetStatuses.map(({ spent, remaining, percentage, status }) => ({
      spent, remaining, percentage, status,
    })),
  };
}

export function canSubmitChat(message: string, loading: boolean, remainingQuota: number | null = null): boolean {
  return Boolean(message.trim()) && !loading && remainingQuota !== 0;
}

export function isFinancialQuestion(message: string): boolean {
  return /keuangan\w*|cashflow|arus kas|pengeluaran\w*|pemasukan\w*|saldo\w*|uang|duit|budget\w*|anggaran\w*|tabungan\w*|tagihan\w*|hemat|boros|kekayaan|net worth|aset|utang|rekening/i.test(message);
}

export function quotaIsExhausted(remainingQuota: number | null): boolean {
  return remainingQuota !== null && remainingQuota <= 0;
}

export function quotaFromResponse(status: number, body: unknown): number | null {
  if (status !== 429 || !body || typeof body !== 'object') return null;
  const remaining = (body as { remaining?: unknown }).remaining;
  return typeof remaining === 'number' && Number.isFinite(remaining) ? Math.max(0, remaining) : null;
}

export function createChatPayload(messages: ChatMessage[], includeContext: boolean, context: ArtaFinancialContext | null) {
  const boundedMessages = messages.slice(-20).map(({ role, content }) => ({
    role,
    content: content.trim().slice(0, 4000),
  }));
  return {
    messages: boundedMessages,
    ...(includeContext && context ? { context: JSON.stringify(context).slice(0, 8000) } : {}),
  };
}

export function createAssistantRequestPayload(messages: ChatMessage[], consent: boolean, privacyMode: boolean, period?: string) {
  const approved = consent && !privacyMode && Boolean(period);
  return {
    messages: messages.slice(-20).map(({ role, content }) => ({ role, content: content.trim().slice(0, 4000) })),
    contextMode: approved ? 'financial' as const : 'general' as const,
    consent: consent && !privacyMode,
    privacyMode,
    ...(period ? { period } : {}),
  };
}

export type ChatMessage = { id: string; role: 'user' | 'assistant'; content: string };

export function renderSimpleMarkdown(text: string): string[] {
  return text.split(/\r?\n/).slice(0, 80).map((line) => line.slice(0, 1000));
}
