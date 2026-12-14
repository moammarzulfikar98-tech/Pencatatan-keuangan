import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function assertSafeFinancialAmount(value: number | string): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric) || !Number.isSafeInteger(numeric)) {
    throw new Error('Nominal terlalu besar untuk diproses aman. Gunakan nilai di bawah Rp9.007.199.254.740.991.');
  }
  return numeric;
}

export function addSafeFinancialAmounts(...values: Array<number | string>): number {
  return values.reduce<number>((total, value) => {
    const next = total + assertSafeFinancialAmount(value);
    if (!Number.isSafeInteger(next)) {
      throw new Error('Hasil perhitungan melebihi batas presisi aman.');
    }
    return next;
  }, 0);
}

export function formatRupiah(amount: number): string {
  const isNegative = amount < 0;
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toLocaleString('id-ID');
  return `${isNegative ? '-' : ''}Rp ${formatted}`;
}

export function formatCompactRupiah(val: number): string {
  const abs = Math.abs(val);
  if (abs === 0) return '0';
  if (abs >= 1_000_000_000) {
    const num = (val / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 });
    return `${num} miliar`;
  }
  if (abs >= 1_000_000) {
    const num = (val / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 });
    return `${num}jt`;
  }
  if (abs >= 1_000) {
    const num = Math.round(val / 1_000).toLocaleString('id-ID');
    return `${num}rb`;
  }
  return String(Math.round(val));
}

export const CATEGORY_PALETTE = [
  '#648C78', // Sage Green
  '#7494B8', // Dusty Blue
  '#D5A45F', // Muted Gold
  '#A18BB9', // Lavender
  '#CB8580', // Dusty Rose
  '#C18B72', // Terracotta
  '#609B9B', // Muted Teal
  '#8186B5', // Soft Indigo
] as const;

const KNOWN_CATEGORY_COLOR_MAP: Record<string, string> = {
  'makanan & minuman': CATEGORY_PALETTE[0],
  'transportasi': CATEGORY_PALETTE[1],
  'belanja harian': CATEGORY_PALETTE[2],
  'tagihan & utilitas': CATEGORY_PALETTE[3],
  'hiburan': CATEGORY_PALETTE[4],
  'kesehatan': CATEGORY_PALETTE[5],
  'pendidikan': CATEGORY_PALETTE[6],
  'hadiah': CATEGORY_PALETTE[7],
  'lainnya': CATEGORY_PALETTE[5],
  'penyesuaian saldo': CATEGORY_PALETTE[6],
};

export function getCategoryColor(categoryName: string): string {
  const normalized = (categoryName || 'Lainnya').trim().toLowerCase();
  if (KNOWN_CATEGORY_COLOR_MAP[normalized]) {
    return KNOWN_CATEGORY_COLOR_MAP[normalized];
  }
  let hash = 5381;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 33) ^ normalized.charCodeAt(i);
  }
  const index = Math.abs(hash) % CATEGORY_PALETTE.length;
  return CATEGORY_PALETTE[index];
}

export interface MonthlyCashflowPoint {
  period: string;
  label: string;
  shortMonth: string;
  income: number;
  expense: number;
}

const MONTH_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export function buildSixMonthSeries(
  transactions: Array<{
    transaction_date?: string | null;
    type?: string;
    category?: string | null;
    description?: string | null;
    amount?: number | string | null;
  }>
): MonthlyCashflowPoint[] {
  if (!transactions || transactions.length === 0) return [];

  const map: Record<string, { income: number; expense: number }> = {};
  let latestPeriod = '';

  for (const tx of transactions) {
    const period = (tx.transaction_date || '').slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(period)) continue;
    if (period > latestPeriod) latestPeriod = period;
    // Exclude internal transfers and savings goal movements from income/expense cashflow
    if (
      tx.category === 'Transfer' ||
      (tx.category === 'Tabungan' &&
        (tx.description?.startsWith('Setor Goal:') ||
          tx.description?.startsWith('Cairkan Goal:')))
    ) {
      continue;
    }
    if (!map[period]) map[period] = { income: 0, expense: 0 };
    const amt = assertSafeFinancialAmount(tx.amount ?? 0);
    if (tx.type === 'income') {
      map[period].income = addSafeFinancialAmounts(map[period].income, amt);
    } else {
      map[period].expense = addSafeFinancialAmounts(map[period].expense, amt);
    }
  }

  if (!latestPeriod) return [];

  const [endY, endM] = latestPeriod.split('-').map(Number);
  const endTotalMonths = endY * 12 + (endM - 1);
  const result: MonthlyCashflowPoint[] = [];

  for (let offset = 5; offset >= 0; offset--) {
    const total = endTotalMonths - offset;
    const y = Math.floor(total / 12);
    const m = (total % 12) + 1;
    const period = `${y}-${String(m).padStart(2, '0')}`;
    const entry = map[period] || { income: 0, expense: 0 };
    result.push({
      period,
      label: `${MONTH_SHORT_ID[m - 1]} ${String(y).slice(2)}`,
      shortMonth: MONTH_SHORT_ID[m - 1],
      income: entry.income,
      expense: entry.expense,
    });
  }

  return result;
}
