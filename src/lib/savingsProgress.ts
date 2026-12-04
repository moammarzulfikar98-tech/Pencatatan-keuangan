export interface SavingsPreviewInput {
  mode: 'deposit' | 'withdraw';
  currentSaved: number;
  targetAmount: number;
  rawInput: string;
  accountBalance?: number;
}

export interface SavingsPreviewResult {
  amount: number;
  initialPct: number;
  deltaPct: number;
  nextSaved: number;
  nextPct: number;
  remainingTarget: number;
  excessAmount: number;
  isTargetAchieved: boolean;
  baseWidthPct: number;
  deltaWidthPct: number;
  remainingWidthPct: number;
  isEmpty: boolean;
  isValid: boolean;
  exceedsAccountBalance: boolean;
  exceedsSavedAmount: boolean;
  errorMessage: string | null;
}

export function parseNumericDigits(raw: string): number {
  const digits = (raw || '').replace(/[^\d]/g, '');
  if (!digits) return 0;
  const num = Number(digits);
  return Number.isFinite(num) ? num : 0;
}

export function formatThousandsInput(raw: string): string {
  const digits = (raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  const num = Number(digits);
  if (!Number.isFinite(num)) return '';
  return num.toLocaleString('id-ID');
}

export function formatPercentId(pct: number): string {
  const safe = Number.isFinite(pct) ? pct : 0;
  return `${safe.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
}

export function calculateSavingsPreview({
  mode,
  currentSaved,
  targetAmount,
  rawInput,
  accountBalance,
}: SavingsPreviewInput): SavingsPreviewResult {
  const safeSaved = Math.max(0, Number.isFinite(currentSaved) ? currentSaved : 0);
  const safeTarget = Math.max(0, Number.isFinite(targetAmount) ? targetAmount : 0);
  const trimmed = (rawInput || '').trim();
  const isEmpty = trimmed.length === 0;
  const isNegative = trimmed.startsWith('-');
  const parsedAmount = isNegative ? -parseNumericDigits(trimmed) : parseNumericDigits(trimmed);

  const validAmount = !isEmpty && parsedAmount > 0 && Number.isFinite(parsedAmount) ? parsedAmount : 0;
  const exceedsAccountBalance =
    mode === 'deposit' &&
    accountBalance !== undefined &&
    Number.isFinite(accountBalance) &&
    validAmount > accountBalance;
  const exceedsSavedAmount = mode === 'withdraw' && validAmount > safeSaved;

  let errorMessage: string | null = null;
  if (!isEmpty) {
    if (isNegative || parsedAmount <= 0) {
      errorMessage = 'Nominal harus lebih dari Rp 0';
    } else if (exceedsAccountBalance) {
      errorMessage = 'Nominal melebihi saldo rekening sumber dana';
    } else if (exceedsSavedAmount) {
      errorMessage = 'Nominal penarikan melebihi saldo tabungan saat ini';
    }
  }

  const isValid =
    !isEmpty &&
    validAmount > 0 &&
    !exceedsAccountBalance &&
    !exceedsSavedAmount;

  const initialPct = safeTarget > 0 ? (safeSaved / safeTarget) * 100 : 0;
  const rawDeltaPct = safeTarget > 0 ? (validAmount / safeTarget) * 100 : 0;
  const deltaPct = mode === 'deposit' ? rawDeltaPct : -rawDeltaPct;

  const nextSaved =
    mode === 'deposit'
      ? safeSaved + validAmount
      : Math.max(0, safeSaved - validAmount);

  const nextPct = safeTarget > 0 ? (nextSaved / safeTarget) * 100 : 0;
  const remainingTarget = safeTarget > 0 ? Math.max(0, safeTarget - nextSaved) : 0;
  const excessAmount = safeTarget > 0 && nextSaved > safeTarget ? nextSaved - safeTarget : 0;
  const isTargetAchieved = safeTarget > 0 && nextSaved >= safeTarget;

  let baseWidthPct = 0;
  let deltaWidthPct = 0;
  let remainingWidthPct = 100;

  if (mode === 'deposit') {
    baseWidthPct = Math.min(100, Math.max(0, initialPct));
    const clampedNext = Math.min(100, Math.max(0, nextPct));
    deltaWidthPct = Math.max(0, clampedNext - baseWidthPct);
    remainingWidthPct = Math.max(0, 100 - baseWidthPct - deltaWidthPct);
  } else {
    const clampedInitial = Math.min(100, Math.max(0, initialPct));
    const clampedNext = Math.min(100, Math.max(0, nextPct));
    baseWidthPct = clampedNext;
    deltaWidthPct = Math.max(0, clampedInitial - clampedNext);
    remainingWidthPct = Math.max(0, 100 - baseWidthPct - deltaWidthPct);
  }

  return {
    amount: validAmount,
    initialPct,
    deltaPct,
    nextSaved,
    nextPct,
    remainingTarget,
    excessAmount,
    isTargetAchieved,
    baseWidthPct,
    deltaWidthPct,
    remainingWidthPct,
    isEmpty,
    isValid,
    exceedsAccountBalance,
    exceedsSavedAmount,
    errorMessage,
  };
}
