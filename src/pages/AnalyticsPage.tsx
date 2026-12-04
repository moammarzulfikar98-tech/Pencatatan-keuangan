import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { useArtaData } from '@/hooks/useArtaData';
import { MoneyText } from '@/components/ui/MoneyText';
import {
  buildSixMonthSeries,
  formatCompactRupiah,
  formatRupiah,
  getCategoryColor,
} from '@/lib/utils';

const INCOME_COLOR = '#648C78';
const EXPENSE_COLOR = '#CB8580';

export function AnalyticsPage({ privacyMode }: { privacyMode: boolean }) {
  const { transactions, cashflow } = useArtaData();

  // 6 consecutive calendar months, excluding internal transfers
  const monthlyData = useMemo(() => buildSixMonthSeries(transactions), [transactions]);

  // Aggregate category spending (excluding internal transfers & goal deposits) with deterministic muted colors
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    for (const tx of transactions) {
      if (tx.type !== 'expense' || tx.category === 'Transfer') continue;
      if (tx.category === 'Tabungan' && tx.description?.startsWith('Setor Goal:')) continue;
      const cat = (tx.category || 'Lainnya').trim() || 'Lainnya';
      map[cat] = (map[cat] || 0) + (Number(tx.amount) || 0);
    }
    return Object.entries(map)
      .map(([name, value]) => ({
        name,
        value,
        color: getCategoryColor(name),
      }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const totalExpense = categoryData.reduce((acc, c) => acc + c.value, 0);

  return (
    <div className="space-y-7">
      {/* Metrics — Luxury Editorial Card */}
      <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-8 shadow-lux">
        <h1 className="font-serif text-[32px] leading-tight text-arta-fg mb-5">
          Analitik Finansial
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-5 border-t border-arta-border">
          <div>
            <p className="text-xs text-arta-muted">Total Pemasukan Bulan Ini</p>
            <p className="text-2xl font-bold text-arta-income mt-1">
              <MoneyText amount={cashflow.income} privacy={privacyMode} />
            </p>
          </div>
          <div>
            <p className="text-xs text-arta-muted">Total Pengeluaran Bulan Ini</p>
            <p className="text-2xl font-bold text-arta-expense mt-1">
              <MoneyText amount={cashflow.expense} privacy={privacyMode} />
            </p>
          </div>
          <div>
            <p className="text-xs text-arta-muted">Rasio Tabungan (Savings Rate)</p>
            <p className="font-serif font-numeric text-3xl text-arta-fg mt-0.5">
              {cashflow.savingsRate}%
            </p>
          </div>
        </div>
      </div>

      {/* Dual-Line Spline Area Chart */}
      <div className="p-6 sm:p-8 rounded-lux bg-arta-surface border border-arta-border shadow-lux">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="font-serif text-2xl text-arta-fg">
              Tren Arus Kas (6 Bulan Terakhir)
            </h2>
            <p className="text-xs text-arta-muted mt-0.5">
              Perbandingan pemasukan vs pengeluaran aktual (tidak termasuk transfer internal)
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-arta-fg-secondary shrink-0">
            <span className="inline-flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: INCOME_COLOR }}
              />
              Pemasukan
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: EXPENSE_COLOR }}
              />
              Pengeluaran
            </span>
          </div>
        </div>

        {monthlyData.length === 0 ? (
          <div className="py-12 text-center rounded-wallet border border-dashed border-arta-border bg-arta-elevated/40">
            <p className="text-xs text-arta-muted">
              Belum cukup data transaksi untuk menampilkan tren arus kas 6 bulan.
            </p>
          </div>
        ) : (
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="artaIncomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={INCOME_COLOR} stopOpacity={0.24} />
                    <stop offset="95%" stopColor={INCOME_COLOR} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="artaExpenseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={EXPENSE_COLOR} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={EXPENSE_COLOR} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border)" strokeOpacity={0.45} vertical={false} />
                <XAxis
                  dataKey="shortMonth"
                  interval={0}
                  padding={{ left: 12, right: 12 }}
                  stroke="var(--color-muted)"
                  tick={{ fontSize: 11, fill: 'var(--color-muted)' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 'auto']}
                  stroke="var(--color-muted)"
                  tick={{ fontSize: 11, fill: 'var(--color-muted)' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => (privacyMode ? '•••' : formatCompactRupiah(Number(v) || 0))}
                />
                <Tooltip
                  formatter={(val: unknown, name: unknown) => [
                    privacyMode ? 'Rp •••••••' : formatRupiah(Number(val) || 0),
                    String(name ?? ''),
                  ]}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.label ? `Periode ${payload[0].payload.label}` : ''
                  }
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '14px',
                    fontSize: '12px',
                    color: 'var(--color-fg)',
                    boxShadow: 'var(--shadow-lux)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Pemasukan"
                  stroke={INCOME_COLOR}
                  strokeWidth={2.5}
                  fill="url(#artaIncomeFill)"
                  dot={{ r: 3, fill: INCOME_COLOR, strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: INCOME_COLOR, stroke: 'var(--color-surface)', strokeWidth: 2 }}
                  animationDuration={450}
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Pengeluaran"
                  stroke={EXPENSE_COLOR}
                  strokeWidth={2.5}
                  fill="url(#artaExpenseFill)"
                  dot={{ r: 3, fill: EXPENSE_COLOR, strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: EXPENSE_COLOR, stroke: 'var(--color-surface)', strokeWidth: 2 }}
                  animationDuration={450}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Category Breakdown — Donut Chart & Deterministic Legend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-6 sm:p-8 rounded-lux bg-arta-surface border border-arta-border shadow-lux">
          <h2 className="font-serif text-2xl text-arta-fg mb-1">
            Distribusi Kategori Pengeluaran
          </h2>
          <p className="text-xs text-arta-muted mb-4">Proporsi pos belanja terbesar</p>

          {categoryData.length === 0 ? (
            <div className="py-14 text-center rounded-wallet border border-dashed border-arta-border bg-arta-elevated/40">
              <p className="text-xs text-arta-muted">Belum ada pengeluaran tercatat.</p>
            </div>
          ) : (
            <div className="relative h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="62%"
                    outerRadius="86%"
                    paddingAngle={categoryData.length > 1 ? 3 : 0}
                    cornerRadius={4}
                    stroke="none"
                    animationDuration={400}
                  >
                    {categoryData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown, name: unknown) => {
                      const num = Number(val) || 0;
                      const pct = totalExpense > 0 ? Math.round((num / totalExpense) * 100) : 0;
                      const formatted = privacyMode ? 'Rp •••••••' : formatRupiah(num);
                      return [`${formatted} (${pct}%)`, String(name ?? '')];
                    }}
                    contentStyle={{
                      backgroundColor: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '14px',
                      fontSize: '12px',
                      color: 'var(--color-fg)',
                      boxShadow: 'var(--shadow-lux)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Center Total Pengeluaran */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                <span className="text-[11px] font-medium text-arta-muted">
                  Total Pengeluaran
                </span>
                <span className="text-base sm:text-lg font-bold text-arta-fg mt-0.5 max-w-[140px] truncate">
                  <MoneyText amount={totalExpense} privacy={privacyMode} />
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8 rounded-lux bg-arta-surface border border-arta-border shadow-lux">
          <h2 className="font-serif text-2xl text-arta-fg mb-1">
            Rincian Nominal Kategori
          </h2>
          <p className="text-xs text-arta-muted mb-4">
            Total pengeluaran dan persentase per pos belanja
          </p>

          {categoryData.length === 0 ? (
            <div className="py-14 text-center rounded-wallet border border-dashed border-arta-border bg-arta-elevated/40">
              <p className="text-xs text-arta-muted">Belum ada kategori pengeluaran.</p>
            </div>
          ) : (
            <div className="divide-y divide-arta-border overflow-y-auto max-h-64 pr-1">
              {categoryData.map((cat) => {
                const pct = totalExpense > 0 ? Math.round((cat.value / totalExpense) * 100) : 0;
                return (
                  <div key={cat.name} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-medium text-arta-fg truncate">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 font-numeric">
                      <span className="text-arta-muted">{pct}%</span>
                      <span className="font-semibold text-arta-fg">
                        <MoneyText amount={cat.value} privacy={privacyMode} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
