import { describe, it, expect } from 'vitest';
import { buildSixMonthSeries } from './utils';

describe('buildSixMonthSeries', () => {
  it('returns empty array when no transactions exist', () => {
    expect(buildSixMonthSeries([])).toEqual([]);
  });

  it('pads 6 consecutive calendar months including Okt when only Nov has data', () => {
    const series = buildSixMonthSeries([
      { transaction_date: '2026-11-15', type: 'income', amount: 5000000 },
      { transaction_date: '2026-11-20', type: 'expense', amount: 1200000 },
    ]);

    expect(series).toHaveLength(6);
    expect(series.map((s) => s.label)).toEqual([
      'Jun 26',
      'Jul 26',
      'Agu 26',
      'Sep 26',
      'Okt 26',
      'Nov 26',
    ]);
    expect(series[4]).toEqual({ period: '2026-10', label: 'Okt 26', shortMonth: 'Okt', income: 0, expense: 0 });
    expect(series[5]).toEqual({ period: '2026-11', label: 'Nov 26', shortMonth: 'Nov', income: 5000000, expense: 1200000 });
  });

  it('excludes internal Transfer transactions from income/expense totals', () => {
    const series = buildSixMonthSeries([
      { transaction_date: '2026-11-10', type: 'expense', category: 'Transfer', amount: 1000000 },
      { transaction_date: '2026-11-10', type: 'income', category: 'Transfer', amount: 1000000 },
      { transaction_date: '2026-11-15', type: 'expense', category: 'Makanan & Minuman', amount: 250000 },
    ]);

    expect(series[5].income).toBe(0);
    expect(series[5].expense).toBe(250000);
  });

  it('rejects aggregate overflow instead of silently losing precision', () => {
    expect(() => buildSixMonthSeries([
      { transaction_date: '2026-11-01', type: 'income', amount: Number.MAX_SAFE_INTEGER },
      { transaction_date: '2026-11-02', type: 'income', amount: 1 },
    ])).toThrow();
  });

  it('handles year boundary and ISO timestamps without timezone drift', () => {
    const series = buildSixMonthSeries([
      { transaction_date: '2026-01-01T00:15:00Z', type: 'expense', amount: 300000 },
      { transaction_date: '2026-02-10', type: 'income', amount: 2000000 },
    ]);

    expect(series.map((s) => s.period)).toEqual([
      '2025-09',
      '2025-10',
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
    ]);
    expect(series[4].expense).toBe(300000);
    expect(series[5].income).toBe(2000000);
  });
});
