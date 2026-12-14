import { describe, expect, it } from 'vitest';
import { assertSafeFinancialAmount, formatCompactRupiah } from './utils';

describe('financial amount safety', () => {
  it('accepts safe integer amounts and preserves compact display', () => {
    expect(assertSafeFinancialAmount('9007199254740991')).toBe(Number.MAX_SAFE_INTEGER);
    expect(formatCompactRupiah(1_200_000_000)).toBe('1,2 miliar');
  });

  it('rejects values that can lose financial precision', () => {
    expect(() => assertSafeFinancialAmount('9007199254740992')).toThrow();
    expect(() => assertSafeFinancialAmount(1.5)).toThrow();
    expect(() => assertSafeFinancialAmount(Number.NaN)).toThrow();
    expect(() => assertSafeFinancialAmount(Number.POSITIVE_INFINITY)).toThrow();
  });
});
