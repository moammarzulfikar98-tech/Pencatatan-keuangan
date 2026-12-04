import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Trash2,
  Edit3,
  ReceiptText,
} from 'lucide-react';
import { useArtaData } from '@/hooks/useArtaData';
import { MoneyText } from '@/components/ui/MoneyText';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import type { Transaction } from '@/types/database';
import { cn } from '@/lib/utils';

export function TransactionsPage({
  privacyMode,
  onOpenNewTransaction,
}: {
  privacyMode: boolean;
  onOpenNewTransaction: () => void;
}) {
  const { accounts, transactions, updateTransaction, deleteTransaction } = useArtaData();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterAccount, setFilterAccount] = useState('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'highest'>('newest');

  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [editDesc, setEditDesc] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const list = transactions.filter((t) => {
      if (filterType !== 'all' && t.type !== filterType) return false;
      if (filterAccount !== 'ALL' && t.account !== filterAccount) return false;
      if (q) {
        const text = `${t.description || ''} ${t.category || ''} ${t.account || ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    if (sortOrder === 'highest') {
      return [...list].sort((a, b) => Number(b.amount) - Number(a.amount));
    }
    return list;
  }, [transactions, search, filterType, filterAccount, sortOrder]);

  // Group by date
  const grouped = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    for (const tx of filtered) {
      const dateKey = tx.transaction_date || 'Lainnya';
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(tx);
    }
    return Object.entries(groups);
  }, [filtered]);

  const handleOpenEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setEditDesc(tx.description || '');
    setEditAmount(String(tx.amount));
  };

  const handleSaveEdit = async () => {
    if (!editingTx) return;
    await updateTransaction(editingTx.id, {
      description: editDesc.trim(),
      amount: Number(editAmount) || editingTx.amount,
    });
    setEditingTx(null);
  };

  return (
    <div className="space-y-7">
      {/* Header + Toolbar */}
      <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-7 shadow-lux space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-[32px] leading-tight text-arta-fg">
              Transaksi
            </h1>
            <p className="text-xs text-arta-muted mt-0.5">
              Riwayat pemasukan, pengeluaran, dan transfer antar rekening
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenNewTransaction}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg text-xs font-semibold shadow-lux transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Transaksi
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-arta-border">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-arta-muted absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari catatan, kategori, rekening..."
              className="w-full pl-9 pr-4 py-2 rounded-full border border-arta-border bg-arta-elevated text-xs text-arta-fg placeholder:text-arta-muted focus:outline-none focus:border-arta-primary transition-colors"
            />
          </div>

          <SelectField
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | 'income' | 'expense')}
            className="pl-3.5 py-2 rounded-full border border-arta-border bg-arta-elevated text-xs font-medium text-arta-fg"
          >
            <option value="all">Semua Tipe</option>
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </SelectField>

          <SelectField
            value={filterAccount}
            onChange={(e) => setFilterAccount(e.target.value)}
            className="pl-3.5 py-2 rounded-full border border-arta-border bg-arta-elevated text-xs font-medium text-arta-fg"
          >
            <option value="ALL">Semua Rekening</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.name}>
                {acc.name}
              </option>
            ))}
          </SelectField>

          <SelectField
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'highest')}
            className="pl-3.5 py-2 rounded-full border border-arta-border bg-arta-elevated text-xs font-medium text-arta-fg"
          >
            <option value="newest">Terbaru</option>
            <option value="highest">Nominal Terbesar</option>
          </SelectField>
        </div>
      </div>

      {/* Grouped Luxury Ledger */}
      {grouped.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="Tidak ada transaksi ditemukan"
          description="Coba ubah filter pencarian atau catat transaksi baru."
        />
      ) : (
        <div className="space-y-5">
          {grouped.map(([dateKey, items]) => (
            <section
              key={dateKey}
              className="bg-arta-surface border border-arta-border rounded-lux p-5 sm:p-7 shadow-lux"
            >
              <div className="pb-3 border-b border-arta-border flex items-center justify-between">
                <span className="text-xs font-bold text-arta-fg font-numeric">
                  {dateKey}
                </span>
                <span className="text-[11px] text-arta-muted font-numeric">{items.length} mutasi</span>
              </div>

              <div className="divide-y divide-arta-border">
                {items.map((tx) => (
                  <div
                    key={tx.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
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
                          {tx.category} · <span className="text-arta-fg-secondary">{tx.account}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <MoneyText
                        amount={tx.type === 'income' ? tx.amount : -tx.amount}
                        privacy={privacyMode}
                        signed
                        className={cn(
                          'text-sm font-bold',
                          tx.type === 'income' ? 'text-arta-income' : 'text-arta-expense'
                        )}
                      />

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(tx)}
                          className="p-1.5 rounded-full text-arta-muted hover:text-arta-fg hover:bg-arta-elevated transition-colors"
                          aria-label="Edit transaksi"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(tx)}
                          className="p-1.5 rounded-full text-arta-muted hover:text-arta-expense hover:bg-arta-elevated transition-colors"
                          aria-label="Hapus transaksi"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        open={Boolean(editingTx)}
        onClose={() => setEditingTx(null)}
        title="Edit Transaksi"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Nominal (Rp)
            </label>
            <input
              type="number"
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm font-numeric font-bold text-arta-fg focus:outline-none focus:border-arta-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Deskripsi
            </label>
            <input
              type="text"
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg focus:outline-none focus:border-arta-primary"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingTx(null)}
              className="px-4 py-2 rounded-control border border-arta-border text-xs font-medium text-arta-fg"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSaveEdit}
              className="px-4 py-2 rounded-control bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg text-xs font-semibold"
            >
              Simpan
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Hapus Transaksi?"
        maxWidth="sm"
      >
        <p className="text-sm text-arta-fg-secondary">
          Transaksi <strong className="text-arta-fg">{confirmDelete?.description || confirmDelete?.category}</strong> akan
          dihapus dan saldo rekening akan diperbarui otomatis.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmDelete(null)}
            className="px-4 py-2 rounded-control border border-arta-border text-xs font-medium text-arta-fg"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={async () => {
              if (!confirmDelete) return;
              await deleteTransaction(confirmDelete.id);
              setConfirmDelete(null);
            }}
            className="px-4 py-2 rounded-control bg-arta-expense text-white text-xs font-semibold"
          >
            Hapus
          </button>
        </div>
      </Modal>
    </div>
  );
}
