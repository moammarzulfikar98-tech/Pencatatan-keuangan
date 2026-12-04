import { useState, useEffect, useMemo, type FormEvent } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Zap,
  Loader2,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import { useArtaData } from '@/hooks/useArtaData';
import { useToast } from '@/hooks/useToast';
import { cn, formatRupiah } from '@/lib/utils';

const EXPENSE_CATEGORIES = [
  'Makanan & Minuman',
  'Transportasi',
  'Belanja Harian',
  'Tagihan & Utilitas',
  'Hiburan',
  'Kesehatan',
  'Pendidikan',
  'Hadiah',
  'Lainnya',
];

const INCOME_CATEGORIES = [
  'Gaji',
  'Bonus',
  'Investasi',
  'Bisnis',
  'Hadiah',
  'Lainnya',
];

const QUICK_PRESETS = [
  { label: 'Kopi', amount: 25000, category: 'Makanan & Minuman' },
  { label: 'Makan Siang', amount: 45000, category: 'Makanan & Minuman' },
  { label: 'Bensin / Parkir', amount: 50000, category: 'Transportasi' },
  { label: 'Belanja Harian', amount: 100000, category: 'Belanja Harian' },
];

interface QuickTransactionModalProps {
  open: boolean;
  onClose: () => void;
  defaultTab?: 'expense' | 'income' | 'transfer';
}

export function QuickTransactionModal({
  open,
  onClose,
  defaultTab = 'expense',
}: QuickTransactionModalProps) {
  const { accounts, createTransaction, createTransfer } = useArtaData();
  const { toast } = useToast();

  const activeAccounts = useMemo(
    () => accounts.filter((a) => !a.is_archived),
    [accounts]
  );
  const [tab, setTab] = useState<'expense' | 'income' | 'transfer'>(defaultTab);
  const [amount, setAmount] = useState('');
  const [accountName, setAccountName] = useState('');
  const [toAccountName, setToAccountName] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(defaultTab);
    }
  }, [open, defaultTab]);

  useEffect(() => {
    if (open) {
      if (activeAccounts.length > 0 && !accountName) {
        setAccountName(activeAccounts[0].name);
      }
      if (activeAccounts.length > 1 && !toAccountName) {
        setToAccountName(activeAccounts[1].name);
      }
    }
  }, [open, activeAccounts, accountName, toAccountName]);

  useEffect(() => {
    if (tab === 'expense') setCategory(EXPENSE_CATEGORIES[0]);
    if (tab === 'income') setCategory(INCOME_CATEGORIES[0]);
  }, [tab]);

  const handleApplyPreset = (preset: (typeof QUICK_PRESETS)[number]) => {
    setTab('expense');
    setAmount(String(preset.amount));
    setCategory(preset.category);
    setDescription(preset.label);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      toast('Nominal transaksi harus lebih dari Rp 0', 'error');
      return;
    }
    if (!accountName) {
      toast('Pilih rekening terlebih dahulu', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (tab === 'transfer') {
        if (!toAccountName || accountName === toAccountName) {
          toast('Rekening tujuan harus berbeda dari rekening asal', 'error');
          setSubmitting(false);
          return;
        }
        await createTransfer({
          fromAccount: accountName,
          toAccount: toAccountName,
          amount: numAmount,
          transaction_date: date,
          notes: description || `Transfer ${accountName} ke ${toAccountName}`,
        });
      } else {
        await createTransaction({
          type: tab,
          amount: numAmount,
          account: accountName,
          category,
          description: description || category,
          transaction_date: date,
        });
      }
      setAmount('');
      setDescription('');
      onClose();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal mencatat transaksi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Catat Transaksi"
      subtitle="Pencatatan cepat pemasukan, pengeluaran, atau transfer antar rekening"
    >
      {/* Mode Selector */}
      <div className="grid grid-cols-3 border-b border-arta-border mb-5 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setTab('expense')}
          className={cn(
            'flex items-center justify-center gap-1.5 py-2.5 border-b-2 transition-colors',
            tab === 'expense'
              ? 'border-arta-primary text-arta-expense'
              : 'border-transparent text-arta-muted hover:text-arta-fg'
          )}
        >
          <ArrowUpRight className="w-3.5 h-3.5" /> Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => setTab('income')}
          className={cn(
            'flex items-center justify-center gap-1.5 py-2.5 border-b-2 transition-colors',
            tab === 'income'
              ? 'border-arta-primary text-arta-income'
              : 'border-transparent text-arta-muted hover:text-arta-fg'
          )}
        >
          <ArrowDownLeft className="w-3.5 h-3.5" /> Pemasukan
        </button>
        <button
          type="button"
          onClick={() => setTab('transfer')}
          className={cn(
            'flex items-center justify-center gap-1.5 py-2.5 border-b-2 transition-colors',
            tab === 'transfer'
              ? 'border-arta-primary text-arta-fg'
              : 'border-transparent text-arta-muted hover:text-arta-fg'
          )}
        >
          <ArrowLeftRight className="w-3.5 h-3.5" /> Transfer
        </button>
      </div>

      {/* 1-Tap Quick Presets for Expense */}
      {tab === 'expense' && (
        <div className="mb-4">
          <p className="text-[11px] font-medium text-arta-muted mb-2 flex items-center gap-1">
            <Zap className="w-3 h-3 text-arta-warning" /> Catat Instan 1-Tap
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="px-3 py-1.5 rounded-full text-xs font-medium border border-arta-border bg-arta-elevated/60 hover:border-arta-primary text-arta-fg transition-colors"
              >
                {preset.label} · <span className="font-numeric text-arta-muted">{formatRupiah(preset.amount)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
            Nominal (Rp)
          </label>
          <input
            type="number"
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            className="w-full px-3.5 py-3 rounded-control border border-arta-border bg-arta-bg text-xl font-bold font-numeric text-arta-fg focus:outline-none focus:border-arta-primary transition-colors"
            required
          />
        </div>

        <div className={cn('grid gap-3', tab === 'transfer' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1')}>
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              {tab === 'transfer' ? 'Dari Rekening' : 'Rekening / Dompet'}
            </label>
            <SelectField
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              className="pl-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg"
              required
            >
              {activeAccounts.length === 0 && <option value="">Belum ada rekening</option>}
              {activeAccounts.map((acc) => (
                <option key={acc.id} value={acc.name}>
                  {acc.name}
                </option>
              ))}
            </SelectField>
          </div>

          {tab === 'transfer' && (
            <div>
              <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
                Ke Rekening
              </label>
              <SelectField
                value={toAccountName}
                onChange={(e) => setToAccountName(e.target.value)}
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
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {tab !== 'transfer' && (
            <div>
              <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
                Kategori
              </label>
              <SelectField
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="pl-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg"
              >
                {(tab === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </SelectField>
            </div>
          )}

          <div className={tab === 'transfer' ? 'sm:col-span-2' : ''}>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Tanggal
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg focus:outline-none focus:border-arta-primary transition-colors"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
            Catatan / Deskripsi (Opsional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              tab === 'transfer'
                ? 'Cth: Top up e-wallet bulanan'
                : 'Cth: Makan siang bersama tim'
            }
            className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg placeholder:text-arta-muted focus:outline-none focus:border-arta-primary transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || activeAccounts.length === 0}
          className="w-full py-3 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-lux"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...
            </>
          ) : tab === 'transfer' ? (
            'Kirim Transfer'
          ) : (
            'Simpan Transaksi'
          )}
        </button>
      </form>
    </Modal>
  );
}
