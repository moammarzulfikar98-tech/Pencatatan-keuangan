import { useState } from 'react';
import {
  Plus,
  Archive,
  RotateCcw,
  Trash2,
  Edit3,
  SlidersHorizontal,
  ArrowLeftRight,
  Wallet,
  History,
} from 'lucide-react';
import { useArtaData } from '@/hooks/useArtaData';
import { AccountBadge } from '@/components/ui/AccountBadge';
import { MoneyText } from '@/components/ui/MoneyText';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { AccountFormModal } from '@/components/modals/AccountFormModal';
import { BalanceAdjustmentModal } from '@/components/modals/BalanceAdjustmentModal';
import type { Account } from '@/types/database';
import { cn } from '@/lib/utils';

const TYPE_LABELS: Record<string, string> = {
  bank: 'Bank',
  ewallet: 'E-Wallet',
  cash: 'Tunai',
  savings: 'Tabungan',
  investment: 'Investasi',
  deposit: 'Deposito',
  credit_card: 'Kartu Kredit',
  other: 'Lainnya',
};

export function AccountsPage({
  privacyMode,
  onOpenTransfer,
}: {
  privacyMode: boolean;
  onOpenTransfer: () => void;
}) {
  const {
    accountPersistenceMode,
    accounts,
    transactions,
    balances,
    netWorth,
    archiveAccount,
    restoreAccount,
    deleteAccount,
  } = useArtaData();

  const [showArchived, setShowArchived] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [adjustTarget, setAdjustTarget] = useState<Account | null>(null);
  const [historyAccount, setHistoryAccount] = useState<Account | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Account | null>(null);

  const visibleAccounts = accounts.filter((a) =>
    showArchived ? a.is_archived : !a.is_archived
  );

  const archivedCount = accounts.filter((a) => a.is_archived).length;

  const accountTransactions = historyAccount
    ? transactions.filter((t) => t.account === historyAccount.name)
    : [];

  return (
    <div className="space-y-7">
      {/* Header Summary — Luxury Card */}
      <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-8 shadow-lux">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
          <div>
            <h1 className="font-serif text-[32px] leading-tight text-arta-fg">
              Dompet &amp; Rekening
            </h1>
            <p className="text-xs text-arta-muted mt-1">
              {accounts.filter((a) => !a.is_archived).length} rekening aktif ·{' '}
              <span className="font-medium text-arta-fg-secondary">
                {accountPersistenceMode === 'supabase' ? 'Cloud Sync (Supabase)' : 'Penyimpanan Lokal'}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenTransfer}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-arta-border bg-arta-elevated text-arta-fg text-xs font-semibold hover:border-arta-primary transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-arta-muted" /> Transfer
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingAccount(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg text-xs font-semibold shadow-lux transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Rekening
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-5 border-t border-arta-border">
          <div>
            <p className="text-xs text-arta-muted">Total Likuiditas</p>
            <p className="font-serif font-numeric text-3xl text-arta-fg mt-1">
              <MoneyText amount={netWorth.totalLiquidBalance} privacy={privacyMode} />
            </p>
          </div>

          <div>
            <p className="text-xs text-arta-muted">Total Aset</p>
            <p
              className={cn(
                'text-xl font-bold mt-1.5',
                netWorth.totalAssets > 0 ? 'text-arta-income' : 'text-arta-fg'
              )}
            >
              <MoneyText amount={netWorth.totalAssets} privacy={privacyMode} />
            </p>
            <p className="text-[11px] text-arta-muted mt-0.5">Termasuk tabungan &amp; investasi</p>
          </div>

          <div>
            <p className="text-xs text-arta-muted">Total Kewajiban</p>
            <p
              className={cn(
                'text-xl font-bold mt-1.5',
                netWorth.totalLiabilities > 0 ? 'text-arta-expense' : 'text-arta-fg'
              )}
            >
              <MoneyText amount={netWorth.totalLiabilities} privacy={privacyMode} />
            </p>
            <p className="text-[11px] text-arta-muted mt-0.5">Kartu kredit &amp; pinjaman</p>
          </div>
        </div>
      </div>

      {/* Filter Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-full bg-arta-surface border border-arta-border shadow-lux text-xs font-semibold">
          <button
            type="button"
            onClick={() => setShowArchived(false)}
            className={cn(
              'px-4 py-1.5 rounded-full transition-colors',
              !showArchived
                ? 'bg-arta-primary text-arta-primary-fg'
                : 'text-arta-muted hover:text-arta-fg'
            )}
          >
            Aktif ({accounts.filter((a) => !a.is_archived).length})
          </button>
          <button
            type="button"
            onClick={() => setShowArchived(true)}
            className={cn(
              'px-4 py-1.5 rounded-full transition-colors',
              showArchived
                ? 'bg-arta-primary text-arta-primary-fg'
                : 'text-arta-muted hover:text-arta-fg'
            )}
          >
            Diarsipkan ({archivedCount})
          </button>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-arta-border bg-arta-surface text-[11px] font-medium text-arta-fg-secondary shadow-lux">
          <span className="w-1.5 h-1.5 rounded-full bg-arta-fg" />
          {accountPersistenceMode === 'supabase' ? 'Cloud Sync (Supabase)' : 'Penyimpanan Lokal'}
        </span>
      </div>

      {/* Accounts Grid */}
      {visibleAccounts.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title={showArchived ? 'Tidak ada rekening diarsipkan' : 'Belum ada rekening terdaftar'}
          description={
            showArchived
              ? 'Rekening yang diarsipkan akan muncul di sini dan riwayat transaksinya tetap aman.'
              : 'Tambahkan rekening bank, e-wallet, tabungan, atau dompet tunai Anda secara kustom.'
          }
          action={
            !showArchived && (
              <button
                type="button"
                onClick={() => {
                  setEditingAccount(null);
                  setFormOpen(true);
                }}
                className="px-4 py-2 rounded-control bg-arta-primary text-arta-primary-fg text-xs font-semibold"
              >
                + Buat Rekening Pertama
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleAccounts.map((acc) => {
            const summary = balances[acc.name];
            const bal = summary ? summary.balance : Number(acc.initial_balance || 0);
            const txCount = summary ? summary.transactionCount : 0;

            return (
              <div
                key={acc.id}
                className="p-5 rounded-card bg-arta-surface border border-arta-border flex flex-col justify-between hover:border-arta-muted transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <AccountBadge icon={acc.icon} color={acc.color} size="md" />
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-arta-fg truncate">
                          {acc.name}
                        </h3>
                        <p className="text-[11px] text-arta-muted truncate">
                          {acc.institution_name || TYPE_LABELS[acc.account_type] || 'Rekening'}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 px-2 py-0.5 rounded-control text-[10px] font-medium border border-arta-border bg-arta-elevated text-arta-muted">
                      {TYPE_LABELS[acc.account_type] || 'Custom'}
                    </span>
                  </div>

                  <div className="mt-5">
                    <p className="text-[11px] text-arta-muted">Saldo Saat Ini</p>
                    <p
                      className={cn(
                        'text-xl font-bold mt-0.5',
                        bal < 0 ? 'text-arta-expense' : 'text-arta-fg'
                      )}
                    >
                      <MoneyText amount={bal} privacy={privacyMode} />
                    </p>
                  </div>

                  {acc.notes && (
                    <p className="text-[11px] text-arta-muted mt-2 line-clamp-1">{acc.notes}</p>
                  )}
                </div>

                <div className="mt-5 pt-3.5 border-t border-arta-border flex items-center justify-between gap-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setHistoryAccount(acc)}
                    className="inline-flex items-center gap-1 text-arta-muted hover:text-arta-fg font-medium py-1 px-2 rounded-control hover:bg-arta-elevated transition-colors"
                  >
                    <History className="w-3.5 h-3.5" /> <span className="font-numeric">{txCount}</span> mutasi
                  </button>

                  <div className="flex items-center gap-1">
                    {!acc.is_archived && (
                      <>
                        <button
                          type="button"
                          onClick={() => setAdjustTarget(acc)}
                          title="Sesuaikan Saldo"
                          className="p-1.5 rounded-control text-arta-muted hover:text-arta-fg hover:bg-arta-elevated transition-colors"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAccount(acc);
                            setFormOpen(true);
                          }}
                          title="Edit Rekening"
                          className="p-1.5 rounded-control text-arta-muted hover:text-arta-fg hover:bg-arta-elevated transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => archiveAccount(acc.id)}
                          title="Arsipkan Rekening"
                          className="p-1.5 rounded-control text-arta-muted hover:text-arta-fg hover:bg-arta-elevated transition-colors"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    {acc.is_archived && (
                      <button
                        type="button"
                        onClick={() => restoreAccount(acc.id)}
                        title="Pulihkan Rekening"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-control text-arta-income hover:bg-arta-elevated font-semibold"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Pulihkan
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(acc)}
                      title="Hapus Rekening"
                      className="p-1.5 rounded-control text-arta-muted hover:text-arta-expense hover:bg-arta-elevated transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <AccountFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingAccount={editingAccount}
      />

      {/* Balance Adjustment Modal */}
      <BalanceAdjustmentModal
        open={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
        account={adjustTarget}
        currentBalance={
          adjustTarget
            ? balances[adjustTarget.name]?.balance ?? Number(adjustTarget.initial_balance || 0)
            : 0
        }
      />

      {/* Account Transaction History Modal */}
      <Modal
        open={Boolean(historyAccount)}
        onClose={() => setHistoryAccount(null)}
        title={`Riwayat Transaksi · ${historyAccount?.name || ''}`}
        subtitle="Daftar transaksi yang tercatat pada rekening ini"
      >
        {accountTransactions.length === 0 ? (
          <EmptyState
            icon={History}
            title="Belum ada transaksi"
            description="Transaksi yang menggunakan rekening ini akan otomatis muncul di sini."
          />
        ) : (
          <div className="divide-y divide-arta-border">
            {accountTransactions.map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-arta-fg truncate">
                    {tx.description || tx.category}
                  </p>
                  <p className="text-[11px] text-arta-muted">
                    {tx.transaction_date} · {tx.category}
                  </p>
                </div>
                <MoneyText
                  amount={tx.type === 'income' ? tx.amount : -tx.amount}
                  privacy={privacyMode}
                  signed
                  className={cn(
                    'text-sm font-semibold shrink-0',
                    tx.type === 'income' ? 'text-arta-income' : 'text-arta-expense'
                  )}
                />
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Hapus Rekening?"
        maxWidth="sm"
      >
        <p className="text-sm text-arta-fg-secondary leading-relaxed">
          Apakah Anda yakin ingin menghapus rekening{' '}
          <strong className="text-arta-fg">{confirmDelete?.name}</strong>?
          Rekening yang memiliki riwayat transaksi disarankan untuk diarsipkan agar histori tidak
          kehilangan referensi.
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
              await deleteAccount(confirmDelete.id);
              setConfirmDelete(null);
            }}
            className="px-4 py-2 rounded-control bg-arta-expense text-white text-xs font-semibold"
          >
            Ya, Hapus
          </button>
        </div>
      </Modal>
    </div>
  );
}
