import { describe, expect, it } from 'vitest';
import { addSafeFinancialAmounts, assertSafeFinancialAmount, formatCompactRupiah } from './utils';

describe('financial amount safety', () => {
  it('accepts safe integer amounts and preserves compact display', () => {
    expect(assertSafeFinancialAmount('9007199254740991')).toBe(Number.MAX_SAFE_INTEGER);
    expect(formatCompactRupiah(1_200_000_000)).toBe('1,2 miliar');
    expect(addSafeFinancialAmounts(4_000_000_000_000_000, '500000000000000')).toBe(4_500_000_000_000_000);
    expect(() => addSafeFinancialAmounts(Number.MAX_SAFE_INTEGER, 1)).toThrow();
  });

  it('rejects values that can lose financial precision', () => {
    expect(() => assertSafeFinancialAmount('9007199254740992')).toThrow();
    expect(() => assertSafeFinancialAmount(1.5)).toThrow();
    expect(() => assertSafeFinancialAmount(Number.NaN)).toThrow();
    expect(() => assertSafeFinancialAmount(Number.POSITIVE_INFINITY)).toThrow();
  });
});
