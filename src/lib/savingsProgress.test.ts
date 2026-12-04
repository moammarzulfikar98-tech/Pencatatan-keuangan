import { describe, it, expect } from 'vitest';
import {
  calculateSavingsPreview,
  formatThousandsInput,
  formatPercentId,
} from './savingsProgress';

describe('calculateSavingsPreview', () => {
  it('computes exact deposit preview matching reference example', () => {
    const res = calculateSavingsPreview({
      mode: 'deposit',
      currentSaved: 1_813_729,
      targetAmount: 2_700_000,
      rawInput: '300.000',
      accountBalance: 5_000_000,
    });

    expect(res.isValid).toBe(true);
    expect(res.amount).toBe(300_000);
    expect(res.initialPct).toBeCloseTo(67.175, 2);
    expect(res.deltaPct).toBeCloseTo(11.111, 2);
    expect(res.nextPct).toBeCloseTo(78.286, 2);
    expect(res.nextSaved).toBe(2_113_729);
    expect(res.remainingTarget).toBe(586_271);
    expect(res.isTargetAchieved).toBe(false);
    expect(res.baseWidthPct + res.deltaWidthPct + res.remainingWidthPct).toBeCloseTo(100, 4);
  });

  it('caps visual bar at 100% while preserving actual percentage and excess on over-target deposit', () => {
    const res = calculateSavingsPreview({
      mode: 'deposit',
      currentSaved: 2_500_000,
      targetAmount: 2_700_000,
      rawInput: '500000',
      accountBalance: 2_000_000,
    });

    expect(res.isTargetAchieved).toBe(true);
    expect(res.nextSaved).toBe(3_000_000);
    expect(res.nextPct).toBeCloseTo(111.11, 2);
    expect(res.excessAmount).toBe(300_000);
    expect(res.remainingTarget).toBe(0);
    expect(res.baseWidthPct + res.deltaWidthPct).toBeCloseTo(100, 4);
  });

  it('computes withdraw preview with remaining, reduction, and remaining target segments', () => {
    const res = calculateSavingsPreview({
      mode: 'withdraw',
      currentSaved: 1_800_000,
      targetAmount: 2_700_000,
      rawInput: '450000',
    });

    expect(res.isValid).toBe(true);
    expect(res.nextSaved).toBe(1_350_000);
    expect(res.nextPct).toBeCloseTo(50, 2);
    expect(res.deltaPct).toBeCloseTo(-16.67, 2);
    expect(res.remainingTarget).toBe(1_350_000);
    expect(res.baseWidthPct + res.deltaWidthPct + res.remainingWidthPct).toBeCloseTo(100, 4);
  });

  it('rejects empty, zero, negative, insufficient account balance, and excessive withdrawal', () => {
    expect(
      calculateSavingsPreview({ mode: 'deposit', currentSaved: 0, targetAmount: 1_000_000, rawInput: '' }).isValid
    ).toBe(false);

    const zeroRes = calculateSavingsPreview({
      mode: 'deposit',
      currentSaved: 0,
      targetAmount: 1_000_000,
      rawInput: '0',
    });
    expect(zeroRes.isValid).toBe(false);
    expect(zeroRes.errorMessage).toBeTruthy();

    const negRes = calculateSavingsPreview({
      mode: 'deposit',
      currentSaved: 0,
      targetAmount: 1_000_000,
      rawInput: '-50000',
    });
    expect(negRes.isValid).toBe(false);
    expect(negRes.errorMessage).toBeTruthy();

    const overAcc = calculateSavingsPreview({
      mode: 'deposit',
      currentSaved: 0,
      targetAmount: 1_000_000,
      rawInput: '500000',
      accountBalance: 200_000,
    });
    expect(overAcc.exceedsAccountBalance).toBe(true);
    expect(overAcc.isValid).toBe(false);

    const overSaved = calculateSavingsPreview({
      mode: 'withdraw',
      currentSaved: 100_000,
      targetAmount: 1_000_000,
      rawInput: '200000',
    });
    expect(overSaved.exceedsSavedAmount).toBe(true);
    expect(overSaved.isValid).toBe(false);
  });

  it('handles zero target amount safely without NaN or Infinity', () => {
    const res = calculateSavingsPreview({
      mode: 'deposit',
      currentSaved: 100_000,
      targetAmount: 0,
      rawInput: '50000',
      accountBalance: 500_000,
    });

    expect(Number.isFinite(res.initialPct)).toBe(true);
    expect(Number.isFinite(res.nextPct)).toBe(true);
    expect(Number.isFinite(res.deltaPct)).toBe(true);
    expect(res.initialPct).toBe(0);
    expect(res.nextPct).toBe(0);
  });

  it('formats thousands and Indonesian percentage strings', () => {
    expect(formatThousandsInput('1500000')).toBe('1.500.000');
    expect(formatThousandsInput('')).toBe('');
    expect(formatPercentId(67.175)).toBe('67,18%');
  });
});
