import { useState, useEffect, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import type { Account } from '@/types/database';
import { useArtaData } from '@/hooks/useArtaData';
import { useToast } from '@/hooks/useToast';
import { formatRupiah } from '@/lib/utils';

interface BalanceAdjustmentModalProps {
  open: boolean;
  onClose: () => void;
  account: Account | null;
  currentBalance: number;
}

export function BalanceAdjustmentModal({
  open,
  onClose,
  account,
  currentBalance,
}: BalanceAdjustmentModalProps) {
  const { adjustAccountBalance } = useArtaData();
  const { toast } = useToast();
  const [targetBalance, setTargetBalance] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && account) {
      setTargetBalance(String(currentBalance));
      setNote(`Penyesuaian Saldo Fisik ${account.name}`);
    }
  }, [open, account, currentBalance]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!account || submitting) return;

    const num = Number(targetBalance);
    if (isNaN(num)) {
      toast('Nominal saldo tidak valid', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await adjustAccountBalance(account, num, note);
      onClose();
    } catch (err) {
      // toast already handled in adjustAccountBalance
    } finally {
      setSubmitting(false);
    }
  };

  const delta = Number(targetBalance) - currentBalance;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Sesuaikan Saldo Rekening"
      subtitle={`Koreksi saldo riil untuk rekening ${account?.name || ''}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 rounded-control bg-arta-elevated border border-arta-border flex justify-between items-center text-xs">
          <span className="text-arta-muted">Saldo Tercatat Saat Ini</span>
          <span className="font-bold font-numeric text-arta-fg">
            {formatRupiah(currentBalance)}
          </span>
        </div>

        <div>
          <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
            Saldo Riil / Baru (Rp)
          </label>
          <input
            type="number"
            step="any"
            value={targetBalance}
            onChange={(e) => setTargetBalance(e.target.value)}
            className="w-full px-3.5 py-3 rounded-control border border-arta-border bg-arta-bg text-xl font-bold font-numeric text-arta-fg focus:outline-none focus:border-arta-primary transition-colors"
            required
          />
        </div>

        {!isNaN(delta) && delta !== 0 && (
          <p className="text-xs text-arta-muted">
            Akan dibuat mutasi penyesuaian:{' '}
            <span
              className={
                delta > 0
                  ? 'text-arta-income font-bold font-numeric'
                  : 'text-arta-expense font-bold font-numeric'
              }
            >
              {delta > 0 ? '+ ' : ''}
              {formatRupiah(delta)}
            </span>
          </p>
        )}

        <div>
          <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
            Alasan / Catatan Penyesuaian
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Cth: Sinkronisasi mutasi fisik rekening"
            className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg focus:outline-none focus:border-arta-primary transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-lux"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...
            </>
          ) : (
            'Konfirmasi Saldo Baru'
          )}
        </button>
      </form>
    </Modal>
  );
}
