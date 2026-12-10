import { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Loader2,
  Plus,
  Wallet,
} from 'lucide-react';
import { useArtaData } from '@/hooks/useArtaData';
import { MoneyText } from '@/components/ui/MoneyText';
import { SelectField } from '@/components/ui/SelectField';
import { buildSixMonthSeries, formatCompactRupiah, formatRupiah, cn } from '@/lib/utils';
import type { ActivePage } from '@/components/layout/AppShell';

const INSTANT_CHIPS = [
  { label: 'Catat Kopi', amount: 25000, category: 'Makanan & Minuman' },
  { label: 'Makan Siang', amount: 45000, category: 'Makanan & Minuman' },
  { label: 'Bensin', amount: 50000, category: 'Transportasi' },
];

export function DashboardPage({
  privacyMode,
  onNavigate,
  onOpenQuickEntry,
}: {
  privacyMode: boolean;
  onNavigate: (page: ActivePage) => void;
  onOpenQuickEntry: () => void;
}) {
  const {
    accountPersistenceMode,
    accounts,
    transactions,
    goals,
    reminders,
    netWorth,
    cashflow,
    balances,
    budgetStatuses,
    createTransaction,
  } = useArtaData();

  const activeAccounts = accounts.filter((a) => !a.is_archived);
  const [quickAccount, setQuickAccount] = useState('');
  const [recordingChip, setRecordingChip] = useState<string | null>(null);

  const selectedQuickAccount = quickAccount || activeAccounts[0]?.name || '';

  const handleOneTap = async (chip: (typeof INSTANT_CHIPS)[number]) => {
    if (!selectedQuickAccount || recordingChip) return;
    setRecordingChip(chip.label);
    try {
      await createTransaction({
        type: 'expense',
        amount: chip.amount,
        account: selectedQuickAccount,
        category: chip.category,
        description: `${chip.label} (Catat Instan)`,
        transaction_date: new Date().toISOString().split('T')[0],
      });
    } finally {
      setRecordingChip(null);
    }
  };

  // Monthly spline chart series from actual transactions (always 6-month window when transactions exist)
  const chartData = useMemo(() => buildSixMonthSeries(transactions), [transactions]);

  // Sort active accounts by balance descending so highest-balance portfolio card is featured
  const sortedAccounts = useMemo(() => {
    return [...activeAccounts].sort((a, b) => {
      const balA = balances[a.name]?.balance ?? Number(a.initial_balance || 0);
      const balB = balances[b.name]?.balance ?? Number(b.initial_balance || 0);
      return balB - balA;
    });
  }, [activeAccounts, balances]);

  // Accurate, non-misleading Arta Insight logic
  const overBudgetCount = budgetStatuses.filter((b) => b.status === 'exceeded').length;
  const warningBudgetCount = budgetStatuses.filter((b) => b.status === 'warning').length;
  const upcomingReminders = reminders
    .filter((r) => !r.total_amount || r.paid_amount < r.total_amount)
    .slice(0, 3);

  const recentTx = transactions.slice(0, 5);

  const renderInsightText = () => {
    if (netWorth.netWorth < 0) {
      return (
        <span className="text-arta-expense">
          <strong>Perhatian:</strong> Total kekayaan bersih saat ini negatif. Prioritaskan penyeimbangan arus kas sebelum menambah komitmen baru.
        </span>
      );
    }
    if (transactions.length === 0 && budgetStatuses.length === 0) {
      return (
        <span className="text-arta-fg-secondary">
          <strong>Insight:</strong> Belum ada mutasi atau budget bulan ini. Catat transaksi pertama atau atur plafon anggaran untuk memantau kesehatan kas Anda.
        </span>
      );
    }
    if (overBudgetCount > 0) {
      return (
        <span className="text-arta-expense">
          <strong>Perhatian:</strong> Terdapat {overBudgetCount} kategori pengeluaran yang melampaui batas budget bulan ini.
        </span>
      );
    }
    if (warningBudgetCount > 0) {
      return (
        <span className="text-arta-warning">
          <strong>Pantauan:</strong> {warningBudgetCount} kategori mendekati batas maksimal budget (&gt;80%).
        </span>
      );
    }
    if (budgetStatuses.length === 0) {
      return (
        <span className="text-arta-fg-secondary">
          <strong>Insight:</strong> Likuiditas aktif{' '}
          <MoneyText amount={netWorth.totalLiquidBalance} privacy={privacyMode} className="font-semibold text-arta-fg" />.
          Atur budget bulanan untuk mendapatkan evaluasi batas pengeluaran.
        </span>
      );
    }
    const nextBill = upcomingReminders[0];
    return (
      <span className="text-arta-fg-secondary">
        <strong>Insight:</strong> Anggaran bulanan terkendali dengan likuiditas{' '}
        <MoneyText amount={netWorth.totalLiquidBalance} privacy={privacyMode} className="font-semibold text-arta-fg" />.
        {nextBill ? ` Tagihan terdekat: ${nextBill.title} (${nextBill.due_date}).` : ''}
      </span>
    );
  };

  return (
    <div className="space-y-7 [container-type:inline-size]">
      {/* SPLIT LUXURY HERO */}
      <section className="grid grid-cols-1 arta-split gap-7 items-stretch">
        {/* LEFT HERO CARD: Net Worth + Trio Metrics + Dual-Line Spline Chart + Quick Entry */}
        <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-8 shadow-lux flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-arta-muted font-medium">
                Total Kekayaan Bersih
              </span>
              <span className="font-numeric text-[12.5px] font-semibold text-arta-muted">
                {cashflow.savingsRate > 0 ? (
                  <span className="text-arta-income">{cashflow.savingsRate}% rasio simpan</span>
                ) : (
                  `${activeAccounts.length} rekening aktif`
                )}
              </span>
            </div>

            <div className="min-w-0 [overflow-wrap:anywhere] font-serif font-numeric text-[clamp(28px,10vw,38px)] sm:text-[52px] leading-[1.05] tracking-[-0.02em] text-arta-fg mt-1.5 mb-3.5">
              <MoneyText amount={netWorth.netWorth} privacy={privacyMode} />
            </div>

            {/* 3-Column Metrics Trio */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-arta-border my-4">
              <div>
                <div className="text-xs text-arta-muted">Pemasukan</div>
                <div
                  className={cn(
                    'text-lg font-bold mt-0.5',
                    cashflow.income > 0 ? 'text-arta-income' : 'text-arta-fg'
                  )}
                >
                  <MoneyText amount={cashflow.income} privacy={privacyMode} />
                </div>
              </div>
              <div>
                <div className="text-xs text-arta-muted">Pengeluaran</div>
                <div
                  className={cn(
                    'text-lg font-bold mt-0.5',
                    cashflow.expense > 0 ? 'text-arta-expense' : 'text-arta-fg'
                  )}
                >
                  <MoneyText amount={cashflow.expense} privacy={privacyMode} />
                </div>
              </div>
              <div>
                <div className="text-xs text-arta-muted">Surplus Bersih</div>
                <div
                  className={cn(
                    'text-lg font-bold mt-0.5',
                    cashflow.netCashflow > 0
                      ? 'text-arta-income'
                      : cashflow.netCashflow < 0
                        ? 'text-arta-expense'
                        : 'text-arta-fg'
                  )}
                >
                  <MoneyText amount={cashflow.netCashflow} privacy={privacyMode} signed />
                </div>
              </div>
            </div>

            {/* Dual-Line Spline Chart with Legend & Y-Axis starting from 0 */}
            <div className="mt-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2.5">
                <span className="text-xs font-medium text-arta-muted whitespace-nowrap">
                  Tren Arus Kas (6 Bulan)
                </span>
                <div className="flex items-center gap-4 text-[11px] font-medium text-arta-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-arta-fg inline-block" /> Pemasukan
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 border-t border-dashed border-arta-muted inline-block" /> Pengeluaran
                  </span>
                </div>
              </div>

              {chartData.length === 0 ? (
                <div className="h-[160px] rounded-wallet border border-dashed border-arta-border bg-arta-elevated/40 flex flex-col items-center justify-center text-center px-4">
                  <p className="text-xs text-arta-muted">
                    Grafik tren pemasukan &amp; pengeluaran akan muncul setelah transaksi tercatat.
                  </p>
                </div>
              ) : (
                <div className="h-[170px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 8, right: 10, left: -12, bottom: 0 }}>
                      <CartesianGrid stroke="var(--color-border)" strokeOpacity={0.5} vertical={false} />
                      <XAxis
                        dataKey="label"
                        interval={0}
                        padding={{ left: 10, right: 10 }}
                        stroke="var(--color-muted)"
                        tick={{ fontSize: 10, fill: 'var(--color-muted)' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        domain={[0, 'auto']}
                        stroke="var(--color-muted)"
                        tick={{ fontSize: 10, fill: 'var(--color-muted)' }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) =>
                          privacyMode ? '•••' : formatCompactRupiah(Number(v))
                        }
                      />
                      <Tooltip
                        formatter={(val: any) => formatRupiah(Number(val) || 0)}
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: '14px',
                          fontSize: '12px',
                          color: 'var(--color-fg)',
                          boxShadow: 'var(--shadow-lux)',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="income"
                        name="Pemasukan"
                        stroke="var(--color-fg)"
                        strokeWidth={2}
                        dot={{ r: 3, fill: 'var(--color-fg)', strokeWidth: 0 }}
                        activeDot={{ r: 5 }}
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="expense"
                        name="Pengeluaran"
                        stroke="var(--color-muted)"
                        strokeWidth={1.75}
                        strokeDasharray="4 4"
                        dot={{ r: 2.5, fill: 'var(--color-muted)', strokeWidth: 0 }}
                        activeDot={{ r: 4 }}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Quick-Entry Pills placed next to + Catat */}
          <div className="mt-5 pt-4 border-t border-arta-border flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {INSTANT_CHIPS.map((chip) => {
                const busy = recordingChip === chip.label;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    disabled={busy || activeAccounts.length === 0}
                    onClick={() => handleOneTap(chip)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-arta-border bg-arta-elevated hover:border-arta-primary text-xs font-semibold text-arta-fg transition-colors disabled:opacity-50"
                  >
                    {busy && <Loader2 className="w-3 h-3 animate-spin" />}
                    <span>{chip.label}</span>
                    <span className="font-numeric text-arta-muted">
                      {Math.round(chip.amount / 1000)}rb
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={onOpenQuickEntry}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg text-xs font-semibold transition-colors lg:hidden"
              >
                <Plus className="w-3.5 h-3.5" /> Catat / Transfer
              </button>
            </div>

            {activeAccounts.length > 0 && (
              <SelectField
                value={selectedQuickAccount}
                onChange={(e) => setQuickAccount(e.target.value)}
                aria-label="Rekening sumber Catat Instan"
                wrapperClassName="max-w-[165px]"
                className="pl-3.5 py-1.5 rounded-full border border-arta-border bg-arta-surface text-xs font-medium text-arta-fg truncate"
              >
                {activeAccounts.map((acc) => (
                  <option key={acc.id} value={acc.name}>
                    {acc.name}
                  </option>
                ))}
              </SelectField>
            )}
          </div>
        </div>

        {/* RIGHT HERO CARD: Layered Wallet Stack + Contextual Arta Insight */}
        <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-8 shadow-lux flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-4">
              <h2 className="font-serif text-[26px] leading-tight text-arta-fg">
                Dompet &amp; Aset
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('accounts')}
                className="text-xs font-medium text-arta-muted hover:text-arta-fg inline-flex items-center gap-1 transition-colors"
              >
                {accountPersistenceMode === 'supabase' ? 'Cloud Sync' : 'Lokal'} · Kelola
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {sortedAccounts.length === 0 ? (
              <div className="py-10 px-4 rounded-wallet border border-dashed border-arta-border bg-arta-elevated/40 text-center">
                <Wallet className="w-6 h-6 text-arta-muted mx-auto mb-2" />
                <p className="text-xs text-arta-muted mb-3">
                  Belum ada rekening terdaftar. Tambahkan rekening bank, e-wallet, atau tunai.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('accounts')}
                  className="px-4 py-2 rounded-full bg-arta-primary text-arta-primary-fg text-xs font-semibold"
                >
                  + Tambah Rekening
                </button>
              </div>
            ) : (
              <div className="grid gap-3">
                {sortedAccounts.slice(0, 4).map((acc, idx) => {
                  const bal = balances[acc.name]?.balance ?? Number(acc.initial_balance || 0);
                  const isFeatured = idx === 0;
                  return (
                    <div
                      key={acc.id}
                      onClick={() => onNavigate('accounts')}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') onNavigate('accounts');
                      }}
                      className={cn(
                        'rounded-wallet flex items-center justify-between gap-3 cursor-pointer transition-transform hover:translate-x-0.5',
                        isFeatured
                          ? 'bg-arta-elevated border border-arta-fg/20 border-l-2 border-l-arta-fg px-5 py-4 shadow-sm'
                          : 'bg-arta-elevated/60 border border-arta-border px-5 py-3.5'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-arta-border"
                          style={{ backgroundColor: acc.color || '#78716C' }}
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-arta-fg truncate">{acc.name}</div>
                          <div className="text-xs text-arta-muted truncate">
                            {acc.institution_name || acc.account_type}
                          </div>
                        </div>
                      </div>

                      <MoneyText
                        amount={bal}
                        privacy={privacyMode}
                        className={cn(
                          'font-bold text-arta-fg shrink-0',
                          isFeatured ? 'text-base' : 'text-sm'
                        )}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-5 pt-3.5 border-t border-arta-border text-[12.5px] leading-relaxed">
            {renderInsightText()}
          </div>
        </div>
      </section>

      {/* LOWER ASYMMETRIC GRID */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-7">
        {/* LEFT: Aktivitas Terkini */}
        <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-8 shadow-lux">
          <div className="flex items-baseline justify-between mb-3.5">
            <h2 className="font-serif text-[26px] leading-tight text-arta-fg">
              Aktivitas Terkini
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="text-xs font-medium text-arta-muted hover:text-arta-fg inline-flex items-center gap-1 transition-colors"
            >
              Semua Transaksi <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentTx.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-xs text-arta-muted mb-3">
                Belum ada transaksi tercatat.
              </p>
              <button
                type="button"
                onClick={onOpenQuickEntry}
                className="px-4 py-2 rounded-full border border-arta-border text-xs font-semibold text-arta-fg hover:bg-arta-elevated transition-colors"
              >
                + Catat Transaksi Pertama
              </button>
            </div>
          ) : (
            <div className="divide-y divide-arta-border">
              {recentTx.map((tx) => (
                <div key={tx.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full border border-arta-border bg-arta-elevated flex items-center justify-center shrink-0">
                      {tx.type === 'income' ? (
                        <ArrowDownLeft className="w-3.5 h-3.5 text-arta-income" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5 text-arta-expense" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-arta-fg truncate">
                        {tx.description || tx.category}
                      </p>
                      <p className="text-xs text-arta-muted truncate">
                        {tx.account} · {tx.transaction_date}
                      </p>
                    </div>
                  </div>

                  <MoneyText
                    amount={tx.type === 'income' ? tx.amount : -tx.amount}
                    privacy={privacyMode}
                    signed
                    className={cn(
                      'text-sm font-bold shrink-0',
                      tx.type === 'income' ? 'text-arta-income' : 'text-arta-expense'
                    )}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Alokasi, Target & Tagihan */}
        <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-8 shadow-lux space-y-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-[26px] leading-tight text-arta-fg">
              Alokasi &amp; Target
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('budgets')}
              className="text-xs font-medium text-arta-muted hover:text-arta-fg inline-flex items-center gap-1 transition-colors"
            >
              Kelola <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {goals.length === 0 && budgetStatuses.length === 0 && upcomingReminders.length === 0 ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-xs text-arta-muted">
                Belum ada budget, target tabungan, atau tagihan terjadwal.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('budgets')}
                  className="px-3.5 py-1.5 rounded-full border border-arta-border text-xs font-semibold hover:bg-arta-elevated"
                >
                  Atur Budget
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('goals')}
                  className="px-3.5 py-1.5 rounded-full border border-arta-border text-xs font-semibold hover:bg-arta-elevated"
                >
                  Buat Target
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {goals.slice(0, 2).map((g) => {
                const pct = Math.min(100, Math.round((g.saved_amount / (g.target_amount || 1)) * 100));
                return (
                  <div key={`g-${g.id}`}>
                    <div className="flex justify-between text-[13px] font-semibold">
                      <span className="truncate text-arta-fg">{g.name}</span>
                      <span className="font-numeric text-arta-fg">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-arta-elevated mt-2 overflow-hidden">
                      <div
                        className="h-full bg-arta-fg rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {budgetStatuses.slice(0, 2).map(({ budget, percentage, status }) => (
                <div key={`b-${budget.id}`}>
                  <div className="flex justify-between text-[13px] font-semibold">
                    <span className="truncate text-arta-fg">Budget {budget.category}</span>
                    <span
                      className={cn(
                        'font-numeric',
                        status === 'exceeded'
                          ? 'text-arta-expense'
                          : status === 'warning'
                            ? 'text-arta-warning'
                            : 'text-arta-muted'
                      )}
                    >
                      {percentage}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-arta-elevated mt-2 overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        status === 'exceeded'
                          ? 'bg-arta-expense'
                          : status === 'warning'
                            ? 'bg-arta-warning'
                            : 'bg-arta-muted'
                      )}
                      style={{ width: `${Math.min(100, percentage)}%` }}
                    />
                  </div>
                </div>
              ))}

              {upcomingReminders.length > 0 && (
                <div className="pt-3 border-t border-arta-border space-y-2">
                  <div className="flex items-center justify-between text-xs text-arta-muted">
                    <span>Tagihan Mendatang</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('reminders')}
                      className="hover:text-arta-fg"
                    >
                      Lihat
                    </button>
                  </div>
                  {upcomingReminders.slice(0, 2).map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-xs">
                      <span className="font-medium text-arta-fg truncate">{r.title}</span>
                      <MoneyText
                        amount={r.monthly_amount || r.total_amount || 0}
                        privacy={privacyMode}
                        className="font-semibold text-arta-warning shrink-0"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
