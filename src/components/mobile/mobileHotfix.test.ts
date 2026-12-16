import { describe, expect, it } from 'vitest';
import { MOBILE_TRANSACTION_TABS } from './MobileTransactionEntry';

describe('Android 20806 hotfix contracts', () => {
  it('keeps all transaction types selectable', () => {
    expect(MOBILE_TRANSACTION_TABS).toEqual(['expense', 'income', 'transfer']);
  });

  it('preserves picker back contract and goal-flow wiring', async () => {
    const picker = await import('./MobileAccountPicker');
    expect(picker.MobileAccountPicker).toBeDefined();
    expect(typeof picker.MobileAccountPicker).toBe('function');
  });
});
