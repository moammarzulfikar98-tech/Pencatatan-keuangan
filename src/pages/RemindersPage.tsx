import { useState, type FormEvent } from 'react';
import { Plus, CalendarCheck, CheckCircle2, Trash2, CreditCard } from 'lucide-react';
import { useArtaData } from '@/hooks/useArtaData';
import { useToast } from '@/hooks/useToast';
import { MoneyText } from '@/components/ui/MoneyText';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import type { PaymentReminder } from '@/types/database';
import { formatRupiah, cn } from '@/lib/utils';

export function RemindersPage({ privacyMode }: { privacyMode: boolean }) {
  const { accounts, reminders, createReminder, payReminder, deleteReminder } = useArtaData();
  const { toast } = useToast();
  const activeAccounts = accounts.filter((a) => !a.is_archived);

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [isRecurring, setIsRecurring] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Pay Modal
  const [payTarget, setPayTarget] = useState<PaymentReminder | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payAccount, setPayAccount] = useState('');

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !Number(monthlyAmount)) return;
    setSubmitting(true);
    try {
      await createReminder({
        title: title.trim(),
        monthly_amount: Number(monthlyAmount),
        total_amount: totalAmount ? Number(totalAmount) : null,
        due_date: dueDate,
        category: 'Tagihan & Cicilan',
        is_recurring: isRecurring,
        note: '',
      });
      setTitle('');
      setMonthlyAmount('');
      setTotalAmount('');
      setCreateOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal menyimpan tagihan', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const openPay = (rem: PaymentReminder) => {
    setPayTarget(rem);
    setPayAmount(String(rem.monthly_amount || rem.total_amount || ''));
    setPayAccount(activeAccounts[0]?.name || '');
  };

  const handlePay = async (e: FormEvent) => {
    e.preventDefault();
    if (!payTarget || !Number(payAmount) || !payAccount) return;
    setSubmitting(true);
    try {
      await payReminder(payTarget, Number(payAmount), payAccount, 1);
      setPayTarget(null);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal mencatat pembayaran tagihan', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-7">
      <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-7 shadow-lux flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-[32px] leading-tight text-arta-fg">
            Cicilan &amp; Tagihan
          </h1>
          <p className="text-xs text-arta-muted mt-0.5">
            Pantau jatuh tempo tagihan rutin dan progres cicilan
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg text-xs font-semibold shadow-lux transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Tambah Tagihan
        </button>
      </div>

      {reminders.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="Belum ada pengingat tagihan"
          description="Catat tagihan internet, listrik, sewa, atau cicilan agar tidak pernah terlambat."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reminders.map((rem) => {
            const isOverdue = rem.due_date < todayStr;
            const total = rem.total_amount || 0;
            const isPaidOff = total > 0 && rem.paid_amount >= total;

            return (
              <div
                key={rem.id}
                className="p-6 rounded-lux bg-arta-surface border border-arta-border shadow-lux flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'text-[10px] font-semibold px-2 py-0.5 rounded-control border',
                            isPaidOff
                              ? 'border-arta-income/30 text-arta-income'
                              : isOverdue
                              ? 'border-arta-expense/30 text-arta-expense'
                              : 'border-arta-warning/30 text-arta-warning'
                          )}
                        >
                          {isPaidOff ? 'Lunas' : isOverdue ? 'Jatuh Tempo' : 'Terjadwal'}
                        </span>
                        {rem.is_recurring && (
                          <span className="text-[10px] font-medium text-arta-muted">Bulanan</span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-arta-fg mt-2">
                        {rem.title}
                      </h3>
                      <p className="text-[11px] text-arta-muted mt-0.5">
                        Jatuh tempo: <span className="font-numeric">{rem.due_date}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteReminder(rem.id)}
                      className="p-1.5 rounded-control text-arta-muted hover:text-arta-expense transition-colors"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between">
                    <div>
                      <p className="text-[11px] text-arta-muted">Nominal / Bulan</p>
                      <p className="text-lg font-bold text-arta-fg">
                        <MoneyText
                          amount={rem.monthly_amount || rem.total_amount || 0}
                          privacy={privacyMode}
                        />
                      </p>
                    </div>
                    {total > 0 && (
                      <div className="text-right">
                        <p className="text-[11px] text-arta-muted">Terbayar</p>
                        <p className="text-xs font-semibold font-numeric text-arta-income">
                          {formatRupiah(rem.paid_amount)} / {formatRupiah(total)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-arta-border flex justify-end">
                  {isPaidOff ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-arta-income">
                      <CheckCircle2 className="w-4 h-4" /> Lunas
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openPay(rem)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-control border border-arta-border bg-arta-surface hover:bg-arta-elevated text-arta-fg text-xs font-semibold transition-colors"
                    >
                      <CreditCard className="w-3.5 h-3.5" /> Catat Pembayaran
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Create Reminder */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Tambah Tagihan / Cicilan"
        maxWidth="sm"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Nama Tagihan
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Cth: Internet Biznet, Cicilan Motor"
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg focus:outline-none focus:border-arta-primary"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
                Tagihan per Bulan (Rp)
              </label>
              <input
                type="number"
                min="1"
                value={monthlyAmount}
                onChange={(e) => setMonthlyAmount(e.target.value)}
                placeholder="350000"
                className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm font-numeric font-bold text-arta-fg focus:outline-none focus:border-arta-primary"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
                Total Cicilan (Opsional)
              </label>
              <input
                type="number"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                placeholder="Kosong jika rutin"
                className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm font-numeric text-arta-fg focus:outline-none focus:border-arta-primary"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Tanggal Jatuh Tempo
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg focus:outline-none focus:border-arta-primary"
              required
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-arta-fg-secondary">
            <input
              type="checkbox"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="rounded accent-arta-primary"
            />
            Tagihan berulang setiap bulan
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-control bg-arta-primary text-arta-primary-fg text-xs font-semibold"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Pengingat'}
          </button>
        </form>
      </Modal>

      {/* Modal Pay Reminder */}
      <Modal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title={`Bayar · ${payTarget?.title || ''}`}
        subtitle="Pembayaran akan dicatat sebagai transaksi pengeluaran pada rekening sumber"
        maxWidth="sm"
      >
        <form onSubmit={handlePay} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Nominal Pembayaran (Rp)
            </label>
            <input
              type="number"
              min="1"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-base font-numeric font-bold text-arta-fg focus:outline-none focus:border-arta-primary"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Rekening Pembayar
            </label>
            <SelectField
              value={payAccount}
              onChange={(e) => setPayAccount(e.target.value)}
              className="pl-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg"
              required
            >
              {activeAccounts.map((acc) => (
                <option key={acc.id} value={acc.name}>
                  {acc.name}
                </option>
              ))}
            </SelectField>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-control bg-arta-primary text-arta-primary-fg text-xs font-semibold"
          >
            {submitting ? 'Memproses...' : 'Konfirmasi Pembayaran'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
