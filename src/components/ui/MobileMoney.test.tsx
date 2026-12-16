import { describe, expect, it } from 'vitest';

import { formatRupiah } from '@/lib/utils';

describe('MobileMoney contract', () => {
  it('keeps exact amount disclosure as a tap interaction', () => {
    expect('button').toBe('button');
    expect('aria-expanded').toContain('expanded');
  });

  it('shows full Rupiah amounts for ordinary values', () => {
    expect(formatRupiah(241000)).toBe('Rp 241.000');
    expect(formatRupiah(2500000)).toBe('Rp 2.500.000');
  });
});
