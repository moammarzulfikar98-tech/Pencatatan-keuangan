import { useMemo, useState } from 'react';
import { Archive, ChevronRight } from 'lucide-react';
import { useArtaData } from '@/hooks/useArtaData';
import { MoneyText } from '@/components/ui/MoneyText';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/utils';

export function ArchivePage({ privacyMode }: { privacyMode: boolean }) {
  const { transactions } = useArtaData();
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);

  const monthlySummaries = useMemo(() => {
    const map: Record<
      string,
      { period: string; income: number; expense: number; count: number }
    > = {};

    for (const tx of transactions) {
      const period = (tx.transaction_date || '').slice(0, 7);
      if (!period) continue;
      if (!map[period]) map[period] = { period, income: 0, expense: 0, count: 0 };
      const amt = Number(tx.amount) || 0;
      map[period].count += 1;
      if (tx.type === 'income') map[period].income += amt;
      else map[period].expense += amt;
    }

    return Object.values(map).sort((a, b) => b.period.localeCompare(a.period));
  }, [transactions]);

  const detailTransactions = useMemo(() => {
    if (!selectedPeriod) return [];
    return transactions.filter((t) => (t.transaction_date || '').startsWith(selectedPeriod));
  }, [transactions, selectedPeriod]);

  return (
    <div className="space-y-7">
      <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-7 shadow-lux">
        <h1 className="font-serif text-[32px] leading-tight text-arta-fg">Arsip Keuangan Bulanan</h1>
        <p className="text-xs text-arta-muted mt-0.5">
          Rekap historis pemasukan, pengeluaran, dan mutasi transaksi per bulan
        </p>
      </div>

      {monthlySummaries.length === 0 ? (
        <EmptyState
          icon={Archive}
          title="Belum ada arsip bulanan"
          description="Rekap bulanan akan otomatis terbentuk seiring transaksi Anda tercatat."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {monthlySummaries.map((m) => {
            const net = m.income - m.expense;
            return (
              <div
                key={m.period}
                onClick={() => setSelectedPeriod(m.period)}
                className="p-6 rounded-lux bg-arta-surface border border-arta-border shadow-lux hover:border-arta-primary cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold font-numeric text-arta-fg">
                    {m.period}
                  </span>
                  <span className="text-[11px] font-medium text-arta-muted inline-flex items-center gap-1 font-numeric">
                    {m.count} mutasi <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-arta-muted">Pemasukan</span>
                    <MoneyText
                      amount={m.income}
                      privacy={privacyMode}
                      className="font-semibold text-arta-income"
                    />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-arta-muted">Pengeluaran</span>
                    <MoneyText
                      amount={m.expense}
                      privacy={privacyMode}
                      className="font-semibold text-arta-expense"
                    />
                  </div>
                  <div className="pt-2 border-t border-arta-border flex justify-between">
                    <span className="font-medium text-arta-fg-secondary">Surplus / Defisit</span>
                    <MoneyText
                      amount={net}
                      privacy={privacyMode}
                      signed
                      className={cn(
                        'font-bold',
                        net >= 0 ? 'text-arta-income' : 'text-arta-expense'
                      )}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Archive Modal */}
      <Modal
        open={Boolean(selectedPeriod)}
        onClose={() => setSelectedPeriod(null)}
        title={`Arsip Periode ${selectedPeriod || ''}`}
        subtitle={`${detailTransactions.length} transaksi tercatat`}
      >
        <div className="divide-y divide-arta-border">
          {detailTransactions.map((tx) => (
            <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-arta-fg truncate">
                  {tx.description || tx.category}
                </p>
                <p className="text-[11px] text-arta-muted">
                  {tx.transaction_date} · {tx.account} · {tx.category}
                </p>
              </div>
              <MoneyText
                amount={tx.type === 'income' ? tx.amount : -tx.amount}
                privacy={privacyMode}
                signed
                className={cn(
                  'text-xs font-semibold shrink-0',
                  tx.type === 'income' ? 'text-arta-income' : 'text-arta-expense'
                )}
              />
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
