import { useState } from 'react';
import { Plus, PieChart, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useArtaData } from '@/hooks/useArtaData';
import { MoneyText } from '@/components/ui/MoneyText';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import { formatRupiah, cn } from '@/lib/utils';

const CATEGORIES = [
  'Makanan & Minuman',
  'Transportasi',
  'Belanja Harian',
  'Tagihan & Utilitas',
  'Hiburan',
  'Kesehatan',
  'Pendidikan',
  'Lainnya',
];

export function BudgetsPage({ privacyMode }: { privacyMode: boolean }) {
  const { budgetStatuses, selectedPeriod, setSelectedPeriod, upsertBudget, deleteBudget } =
    useArtaData();

  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [limit, setLimit] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const totalBudget = budgetStatuses.reduce((acc, b) => acc + Number(b.budget.budget_limit), 0);
  const totalSpent = budgetStatuses.reduce((acc, b) => acc + b.spent, 0);

  const handleSaveBudget = async () => {
    const num = Number(limit);
    if (!num || num <= 0) return;
    setSubmitting(true);
    try {
      await upsertBudget({
        category,
        budget_limit: num,
        period: selectedPeriod,
      });
      setLimit('');
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Overview Card */}
      <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-8 shadow-lux">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="font-serif text-[32px] leading-tight text-arta-fg">
              Budget Bulanan
            </h1>
            <p className="text-xs text-arta-muted mt-0.5 font-numeric">Periode {selectedPeriod}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <input
              type="month"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3.5 py-2 rounded-full border border-arta-border bg-arta-elevated text-xs font-medium text-arta-fg focus:outline-none focus:border-arta-primary"
            />
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg text-xs font-semibold shadow-lux transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Atur Budget
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-5 border-t border-arta-border">
          <div>
            <p className="text-xs text-arta-muted">Total Plafon Budget</p>
            <p className="font-serif font-numeric text-3xl mt-1 text-arta-fg">
              <MoneyText amount={totalBudget} privacy={privacyMode} />
            </p>
          </div>

          <div>
            <p className="text-xs text-arta-muted">Total Terpakai</p>
            <p className="text-xl font-bold mt-1.5 text-arta-expense">
              <MoneyText amount={totalSpent} privacy={privacyMode} />
            </p>
            <p className="text-[11px] text-arta-muted mt-0.5 font-numeric">
              {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}% dari batas
            </p>
          </div>

          <div>
            <p className="text-xs text-arta-muted">Sisa Kuota Budget</p>
            <p className="text-xl font-bold mt-1.5 text-arta-income">
              <MoneyText amount={Math.max(0, totalBudget - totalSpent)} privacy={privacyMode} />
            </p>
            <p className="text-[11px] text-arta-muted mt-0.5">
              <span className="font-numeric">{budgetStatuses.filter((b) => b.status === 'exceeded').length}</span> kategori melebihi batas
            </p>
          </div>
        </div>
      </div>

      {/* Budget Status List */}
      {budgetStatuses.length === 0 ? (
        <EmptyState
          icon={PieChart}
          title="Belum ada budget untuk periode ini"
          description="Atur batas pengeluaran per kategori agar keuangan bulanan tetap terkontrol."
          action={
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-5 py-2.5 rounded-full bg-arta-primary text-arta-primary-fg text-xs font-semibold shadow-lux"
            >
              + Buat Budget Pertama
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {budgetStatuses.map(({ budget, spent, remaining, percentage, status }) => (
            <div
              key={budget.id}
              className="p-6 rounded-lux bg-arta-surface border border-arta-border shadow-lux flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-arta-fg">
                      {budget.category}
                    </span>
                    {status === 'exceeded' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-control border border-arta-expense/30 text-arta-expense">
                        <AlertTriangle className="w-3 h-3" /> Over
                      </span>
                    )}
                    {status === 'safe' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-control border border-arta-income/30 text-arta-income">
                        <CheckCircle2 className="w-3 h-3" /> Aman
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBudget(budget.id)}
                    className="p-1 rounded-control text-arta-muted hover:text-arta-expense transition-colors"
                    title="Hapus budget"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-baseline justify-between text-xs mb-2">
                  <span className="text-arta-muted">
                    Terpakai:{' '}
                    <strong className="text-arta-fg font-numeric">
                      {formatRupiah(spent)}
                    </strong>
                  </span>
                  <span className="text-arta-muted">
                    Batas:{' '}
                    <strong className="text-arta-fg font-numeric">
                      {formatRupiah(Number(budget.budget_limit))}
                    </strong>
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-full bg-arta-elevated overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      status === 'exceeded'
                        ? 'bg-arta-expense'
                        : status === 'warning'
                        ? 'bg-arta-warning'
                        : 'bg-arta-primary'
                    )}
                    style={{ width: `${Math.min(100, percentage)}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-arta-border flex justify-between items-center text-[11px]">
                <span className="text-arta-muted">
                  {status === 'exceeded' ? 'Melebihi kuota:' : 'Sisa kuota:'}{' '}
                  <strong
                    className={cn(
                      'font-numeric',
                      status === 'exceeded' ? 'text-arta-expense' : 'text-arta-income'
                    )}
                  >
                    {formatRupiah(Math.abs(remaining))}
                  </strong>
                </span>
                <span className="font-numeric font-semibold text-arta-muted">{percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Upsert Budget */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Atur Budget Kategori"
        subtitle={`Tentukan batas pengeluaran maksimal untuk periode ${selectedPeriod}`}
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Kategori Pengeluaran
            </label>
            <SelectField
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="pl-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </SelectField>
          </div>

          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Batas Maksimal (Rp)
            </label>
            <input
              type="number"
              min="1"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="Cth: 1500000"
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm font-numeric font-bold text-arta-fg focus:outline-none focus:border-arta-primary"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-control border border-arta-border text-xs font-medium text-arta-fg"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSaveBudget}
              className="px-4 py-2 rounded-control bg-arta-primary text-arta-primary-fg text-xs font-semibold"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Budget'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
