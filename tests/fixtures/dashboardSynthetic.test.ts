import { describe, expect, it } from 'vitest';
import { calculateMonthlyCashflow, calculateNetWorth } from '../../src/services/ledgerEngine';
import {
  dashboardQaAccounts,
  dashboardQaTransactions,
  DASHBOARD_QA_PERIOD,
  dashboardQaNetWorth,
  dashboardQaCashflow,
  dashboardQaSummary,
  dashboardQaChart,
  dashboardQaActivity,
} from './dashboardSynthetic';

describe('dashboard synthetic fixture', () => {
  it('keeps account balance, net worth, cashflow, and activity on one dataset', () => {
    const cashflow = calculateMonthlyCashflow(dashboardQaTransactions, DASHBOARD_QA_PERIOD);
    const netWorth = calculateNetWorth(dashboardQaAccounts, dashboardQaTransactions);

    expect(cashflow).toMatchObject({ income: 6_500_000, expense: 750_000, netCashflow: 5_750_000 });
    expect(netWorth).toMatchObject({ totalAssets: 5_750_000, netWorth: 5_750_000, totalLiquidBalance: 5_750_000 });
    expect(dashboardQaNetWorth).toEqual(netWorth);
    expect(dashboardQaCashflow).toEqual(cashflow);
    expect(dashboardQaSummary).toEqual({
      netWorth: 5_750_000,
      income: 6_500_000,
      expense: 750_000,
      surplus: 5_750_000,
      accountBalance: 5_750_000,
    });
    expect(dashboardQaChart.at(-1)).toMatchObject({ period: DASHBOARD_QA_PERIOD, income: 6_500_000, expense: 750_000 });
    expect(dashboardQaActivity.map((tx) => tx.id)).toEqual([9002, 9001]);
  });
});
