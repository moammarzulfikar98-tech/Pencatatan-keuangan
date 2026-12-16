import { useMemo } from 'react';
import { useArtaData } from '@/hooks/useArtaData';
import { MobileMoney } from '@/components/ui/MobileMoney';
import { buildSixMonthSeries, getCategoryColor } from '@/lib/utils';

export function MobileAnalyticsPage({ privacyMode }: { privacyMode: boolean }) {
  const { transactions, cashflow } = useArtaData();
  const months = useMemo(() => buildSixMonthSeries(transactions), [transactions]);
  const categories = useMemo(() => {
    const totals = new Map<string, number>();
    transactions.forEach((tx) => {
      if (tx.type === 'expense' && tx.category !== 'Transfer') totals.set(tx.category || 'Lainnya', (totals.get(tx.category || 'Lainnya') || 0) + Number(tx.amount || 0));
    });
    return [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [transactions]);
  const max = Math.max(...months.flatMap((item) => [item.income, item.expense]), 1);
  const netCashflow = cashflow.income - cashflow.expense;
  return <div className="royal-page min-w-0 space-y-5">
    <header className="royal-page-header"><h1 className="text-[1.75rem] font-semibold tracking-tight">Analitik</h1><p className="mt-1 text-xs text-arta-muted">Pahami pola keuanganmu.</p></header>
    <section className="grid grid-cols-2 gap-2"><article className="min-w-0 rounded-2xl border border-arta-border bg-arta-surface p-3"><p className="text-[11px] text-arta-muted">Pemasukan</p><MobileMoney amount={cashflow.income} privacy={privacyMode} className="mt-1 block truncate text-sm font-semibold text-arta-income" /></article><article className="min-w-0 rounded-2xl border border-arta-border bg-arta-surface p-3"><p className="text-[11px] text-arta-muted">Pengeluaran</p><MobileMoney amount={cashflow.expense} privacy={privacyMode} className="mt-1 block truncate text-sm font-semibold text-arta-expense" /></article><article className="col-span-2 rounded-2xl bg-arta-primary p-4 text-arta-primary-fg"><div className="flex items-start justify-between gap-3"><div><p className="text-xs opacity-75">Surplus / defisit</p><MobileMoney amount={netCashflow} privacy={privacyMode} className="mt-1 block text-xl font-semibold" /></div><div className="text-right"><p className="text-[11px] opacity-75">Rasio tabungan</p><p className="mt-1 text-lg font-semibold tabular-nums">{privacyMode ? '••%' : `${cashflow.savingsRate}%`}</p></div></div></article></section>
    <section className="rounded-2xl border border-arta-border bg-arta-surface p-4"><div className="mb-4"><h2 className="text-base font-semibold">Tren arus kas</h2><p className="text-xs text-arta-muted">Pemasukan dan pengeluaran per bulan</p></div><div className="grid h-40 grid-cols-6 items-end gap-2 border-b border-arta-border pb-2">{months.map((item) => <div key={item.period} className="flex h-full min-w-0 flex-col items-center justify-end gap-1"><div className="flex h-full w-full items-end justify-center gap-1 rounded-t-md bg-arta-elevated/60 px-0.5"><span role="img" aria-label={`${item.shortMonth} pemasukan ${privacyMode ? 'disamarkan' : item.income}`} className="min-h-0 w-2.5 rounded-t-md bg-arta-income" style={{ height: `${item.income > 0 ? Math.max(3, (item.income / max) * 100) : 0}%` }} /><span role="img" aria-label={`${item.shortMonth} pengeluaran ${privacyMode ? 'disamarkan' : item.expense}`} className="min-h-0 w-2.5 rounded-t-md bg-arta-expense" style={{ height: `${item.expense > 0 ? Math.max(3, (item.expense / max) * 100) : 0}%` }} /></div><span className="text-[10px] text-arta-muted">{item.shortMonth}</span></div>)}</div><div className="mt-4 flex gap-4 text-[11px] text-arta-muted"><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-arta-income" />Pemasukan</span><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-arta-expense" />Pengeluaran</span></div></section>
    <section className="rounded-2xl bg-arta-surface p-4 ring-1 ring-arta-border"><h2 className="mb-3 text-base font-semibold">Pengeluaran terbesar</h2>{categories.length ? <div className="space-y-3">{categories.map(([name, amount]) => <div key={name} className="flex min-w-0 items-center gap-3"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: getCategoryColor(name) }} /><span className="min-w-0 flex-1 truncate text-sm">{name}</span><MobileMoney amount={amount} privacy={privacyMode} className="shrink-0 text-xs font-semibold" /></div>)}</div> : <p className="text-sm text-arta-muted">Belum ada pengeluaran.</p>}</section>
  </div>;
}
