import { useMemo, useState, type FormEvent } from 'react';
import { Plus, Target, ArrowUpCircle, ArrowDownCircle, Trash2, CheckCircle2 } from 'lucide-react';
import { useArtaData } from '@/hooks/useArtaData';
import { useToast } from '@/hooks/useToast';
import { MoneyText } from '@/components/ui/MoneyText';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import type { Goal } from '@/types/database';
import { cn, formatRupiah } from '@/lib/utils';
import {
  calculateSavingsPreview,
  formatPercentId,
  formatThousandsInput,
} from '@/lib/savingsProgress';

const POSITIVE_COLOR = '#648C78';
const NEGATIVE_COLOR = '#CB8580';

export function GoalsPage({ privacyMode }: { privacyMode: boolean }) {
  const { accounts, goals, balances, createGoal, depositGoal, withdrawGoal, deleteGoal } =
    useArtaData();
  const { toast } = useToast();
  const activeAccounts = accounts.filter((a) => !a.is_archived);

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [category, setCategory] = useState('Dana Darurat');
  const [submitting, setSubmitting] = useState(false);

  // Deposit / Withdraw Modal
  const [txMode, setTxMode] = useState<'deposit' | 'withdraw' | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [txAmountInput, setTxAmountInput] = useState('');
  const [txAccount, setTxAccount] = useState('');

  const selectedAccountBalance = useMemo(() => {
    if (!txAccount) return undefined;
    const summary = balances[txAccount];
    if (summary) return summary.balance;
    const acc = activeAccounts.find((a) => a.name === txAccount);
    return acc ? Number(acc.initial_balance || 0) : undefined;
  }, [txAccount, balances, activeAccounts]);

  const preview = useMemo(() => {
    if (!selectedGoal || !txMode) return null;
    return calculateSavingsPreview({
      mode: txMode,
      currentSaved: Number(selectedGoal.saved_amount || 0),
      targetAmount: Number(selectedGoal.target_amount || 0),
      rawInput: txAmountInput,
      accountBalance: selectedAccountBalance,
    });
  }, [selectedGoal, txMode, txAmountInput, selectedAccountBalance]);

  const handleCreateGoal = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !Number(targetAmount) || submitting) return;
    setSubmitting(true);
    try {
      await createGoal({
        name: name.trim(),
        target_amount: Number(targetAmount),
        account: activeAccounts[0]?.name || 'Tabungan',
        category,
        target_date: targetDate || new Date().toISOString().split('T')[0],
      });
      setName('');
      setTargetAmount('');
      setCreateOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal membuat target tabungan', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const openActionModal = (goal: Goal, mode: 'deposit' | 'withdraw') => {
    setSelectedGoal(goal);
    setTxMode(mode);
    setTxAmountInput('');
    setTxAccount(activeAccounts[0]?.name || '');
  };

  const handleCloseTxModal = () => {
    if (submitting) return;
    setTxMode(null);
    setSelectedGoal(null);
    setTxAmountInput('');
  };

  const handleTxAmountChange = (value: string) => {
    const trimmed = value.trim();
    if (trimmed.startsWith('-')) {
      setTxAmountInput(trimmed);
      return;
    }
    setTxAmountInput(formatThousandsInput(value));
  };

  const handleExecuteTx = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedGoal || !txMode || !preview || !txAccount || submitting) return;
    if (!preview.isValid) {
      toast(preview.errorMessage || 'Nominal transaksi tidak valid', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (txMode === 'deposit') {
        await depositGoal(selectedGoal, preview.amount, txAccount);
      } else {
        await withdrawGoal(selectedGoal, preview.amount, txAccount);
      }
      setTxMode(null);
      setSelectedGoal(null);
      setTxAmountInput('');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal memproses transaksi tabungan', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const maskValue = (val: number) => (privacyMode ? 'Rp •••••••' : formatRupiah(val));

  return (
    <div className="space-y-7">
      <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-7 shadow-lux flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-[32px] leading-tight text-arta-fg">Target Tabungan</h1>
          <p className="text-xs text-arta-muted mt-0.5">
            Alokasikan dana dari rekening Anda ke berbagai tujuan finansial
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg text-xs font-semibold shadow-lux transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Buat Target Baru
        </button>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="Belum ada target tabungan"
          description="Mulai rencanakan dana darurat, liburan, atau pembelian impian Anda."
          action={
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="px-5 py-2.5 rounded-full bg-arta-primary text-arta-primary-fg text-xs font-semibold shadow-lux"
            >
              + Buat Target Pertama
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {goals.map((g) => {
            const target = Number(g.target_amount || 0);
            const saved = Number(g.saved_amount || 0);
            const actualPct = target > 0 ? (saved / target) * 100 : 0;
            const barWidth = Math.min(100, Math.max(0, Math.round(actualPct)));
            return (
              <div
                key={g.id}
                className="p-6 rounded-lux bg-arta-surface border border-arta-border shadow-lux flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-control border border-arta-border bg-arta-elevated text-arta-muted">
                        {g.category || 'Tabungan'}
                      </span>
                      <h3 className="text-sm font-semibold text-arta-fg mt-2">
                        {g.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteGoal(g.id)}
                      className="p-1.5 rounded-control text-arta-muted hover:text-arta-expense transition-colors"
                      title="Hapus target"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-bold text-arta-fg">
                        <MoneyText amount={saved} privacy={privacyMode} />
                      </span>
                      <span className="text-arta-muted font-numeric">
                        / {maskValue(target)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-arta-elevated overflow-hidden">
                      <div
                        className="h-full rounded-full bg-arta-primary transition-all"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-arta-muted mt-1.5">
                      <span>{g.target_date ? `Target: ${g.target_date}` : 'Fleksibel'}</span>
                      <span className="font-numeric font-semibold">{Math.round(actualPct)}%</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-5 pt-4 border-t border-arta-border">
                  <button
                    type="button"
                    onClick={() => openActionModal(g, 'deposit')}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-control border border-arta-border bg-arta-surface hover:bg-arta-elevated text-arta-income text-xs font-semibold transition-colors"
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" /> Setor
                  </button>
                  <button
                    type="button"
                    onClick={() => openActionModal(g, 'withdraw')}
                    disabled={saved <= 0}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-control border border-arta-border bg-arta-surface hover:bg-arta-elevated text-arta-fg text-xs font-semibold transition-colors disabled:opacity-40"
                  >
                    <ArrowDownCircle className="w-3.5 h-3.5" /> Tarik
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Create Goal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Buat Target Tabungan"
        maxWidth="sm"
      >
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Nama Target
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Cth: Dana Darurat, Beli Laptop"
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg focus:outline-none focus:border-arta-primary"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Target Nominal (Rp)
            </label>
            <input
              type="number"
              min="1"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="10000000"
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm font-numeric font-bold text-arta-fg focus:outline-none focus:border-arta-primary"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
                Kategori
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg focus:outline-none focus:border-arta-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
                Target Tanggal
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg focus:outline-none focus:border-arta-primary"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-control bg-arta-primary text-arta-primary-fg text-xs font-semibold"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Target'}
          </button>
        </form>
      </Modal>

      {/* Modal Deposit / Withdraw with Real-Time Savings Progress Preview */}
      <Modal
        open={Boolean(txMode)}
        onClose={handleCloseTxModal}
        title={
          txMode === 'deposit'
            ? `Setor ke ${selectedGoal?.name}`
            : `Tarik dari ${selectedGoal?.name}`
        }
        subtitle="Pratinjau perubahan progress dihitung lokal secara real-time"
        maxWidth="sm"
      >
        <form onSubmit={handleExecuteTx} className="space-y-4">
          <div>
            <label
              htmlFor="goal-tx-amount"
              className="block text-xs font-medium text-arta-fg-secondary mb-1.5"
            >
              Nominal (Rp)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-arta-muted pointer-events-none">
                Rp
              </span>
              <input
                id="goal-tx-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={txAmountInput}
                onChange={(e) => handleTxAmountChange(e.target.value)}
                placeholder="300.000"
                className={cn(
                  'w-full pl-10 pr-3.5 py-2.5 rounded-control border bg-arta-surface text-base font-numeric font-bold text-arta-fg focus:outline-none transition-colors',
                  preview?.errorMessage
                    ? 'border-arta-expense focus:border-arta-expense'
                    : 'border-arta-border focus:border-arta-primary'
                )}
              />
            </div>
            {preview?.errorMessage && (
              <p className="text-[11px] font-medium text-arta-expense mt-1.5" role="alert">
                {preview.errorMessage}
              </p>
            )}
          </div>

          {/* Real-Time Savings Progress Preview */}
          {selectedGoal && preview && (
            <div
              data-testid="savings-progress-preview"
              className="p-4 rounded-wallet border border-arta-border bg-arta-elevated/45 space-y-3"
            >
              {/* Header Bar: Initial -> New % + Delta + Target Achieved Badge */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-1.5 font-numeric text-xs">
                  <span className="text-arta-muted">
                    {formatPercentId(preview.initialPct)}
                  </span>
                  <span className="text-arta-muted">→</span>
                  <span className="text-sm font-bold text-arta-fg">
                    {formatPercentId(preview.nextPct)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {preview.amount > 0 && (
                    <span
                      className="text-[11px] font-semibold font-numeric"
                      style={{
                        color: txMode === 'deposit' ? POSITIVE_COLOR : NEGATIVE_COLOR,
                      }}
                    >
                      {txMode === 'deposit' ? '+' : ''}
                      {formatPercentId(preview.deltaPct)} poin
                    </span>
                  )}

                  {txMode === 'deposit' && preview.isTargetAchieved && (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white"
                      style={{ backgroundColor: POSITIVE_COLOR }}
                    >
                      <CheckCircle2 className="w-3 h-3" /> Target tercapai!
                    </span>
                  )}
                </div>
              </div>

              {/* 3-Segment Horizontal Progress Bar */}
              <div
                className="h-3 w-full rounded-full bg-arta-elevated overflow-hidden flex"
                role="progressbar"
                aria-valuenow={Math.min(100, Math.round(preview.nextPct))}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full bg-arta-fg transition-all duration-200"
                  style={{ width: `${preview.baseWidthPct}%` }}
                />
                {preview.deltaWidthPct > 0 && (
                  <div
                    className="h-full transition-all duration-200"
                    style={{
                      width: `${preview.deltaWidthPct}%`,
                      backgroundColor: txMode === 'deposit' ? POSITIVE_COLOR : NEGATIVE_COLOR,
                    }}
                  />
                )}
              </div>

              {/* Nominal Summary */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-numeric">
                <span className="text-arta-fg font-semibold">
                  {maskValue(preview.nextSaved)}{' '}
                  <span className="text-arta-muted font-normal">
                    / {maskValue(Number(selectedGoal.target_amount || 0))}
                  </span>
                </span>
                <span className="text-arta-muted">
                  {preview.excessAmount > 0 ? (
                    <span style={{ color: POSITIVE_COLOR }} className="font-semibold">
                      Kelebihan: {maskValue(preview.excessAmount)}
                    </span>
                  ) : (
                    <>Sisa: {maskValue(preview.remainingTarget)}</>
                  )}
                </span>
              </div>

              {/* Compact 3-Dot Legend */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 border-t border-arta-border text-[10.5px] text-arta-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-arta-fg inline-block" />
                  {txMode === 'deposit' ? 'Saldo awal' : 'Saldo tersisa'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{
                      backgroundColor: txMode === 'deposit' ? POSITIVE_COLOR : NEGATIVE_COLOR,
                    }}
                  />
                  {txMode === 'deposit' ? 'Tambahan setoran' : 'Pengurangan'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-arta-border inline-block" />
                  Sisa target
                </span>
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-arta-fg-secondary">
                {txMode === 'deposit' ? 'Rekening Sumber Dana' : 'Rekening Tujuan Dana'}
              </label>
              {selectedAccountBalance !== undefined && (
                <span className="text-[11px] text-arta-muted font-numeric">
                  Saldo: {maskValue(selectedAccountBalance)}
                </span>
              )}
            </div>
            <SelectField
              value={txAccount}
              onChange={(e) => setTxAccount(e.target.value)}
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
            disabled={submitting || !preview?.isValid || activeAccounts.length === 0}
            className="w-full py-3 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg text-xs font-semibold shadow-lux transition-colors disabled:opacity-45"
          >
            {submitting
              ? 'Memproses...'
              : txMode === 'deposit'
              ? 'Konfirmasi Setoran'
              : 'Konfirmasi Penarikan'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
