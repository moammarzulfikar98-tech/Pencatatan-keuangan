import { Plus, ArrowLeftRight, Archive, Edit3, History, SlidersHorizontal, Wallet } from 'lucide-react';
import { useState } from 'react';
import { useArtaData } from '@/hooks/useArtaData';
import { MobileMoney } from '@/components/ui/MobileMoney';
import { AccountFormModal } from '@/components/modals/AccountFormModal';
import { BalanceAdjustmentModal } from '@/components/modals/BalanceAdjustmentModal';
import type { Account } from '@/types/database';

export function MobileAccountsPage({ privacyMode, onOpenTransfer }: { privacyMode: boolean; onOpenTransfer: () => void }) {
  const { accounts, balances, netWorth, archiveAccount } = useArtaData();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [adjusting, setAdjusting] = useState<Account | null>(null);
  const active = accounts.filter((account) => !account.is_archived);
  return <div className="royal-page space-y-5">
    <header className="royal-page-header"><p className="royal-eyebrow text-xs font-semibold uppercase tracking-[.12em] text-arta-muted">Kendali uang</p><h1 className="mt-1 text-[1.75rem] font-semibold tracking-tight">Rekening</h1><p className="mt-1 text-xs text-arta-muted">Kelola saldo, mutasi, dan dompet aktif</p></header>
    <section className="rounded-3xl bg-arta-surface p-4 ring-1 ring-arta-border">
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs text-arta-muted">Total likuiditas</p><MobileMoney amount={netWorth.totalLiquidBalance} privacy={privacyMode} className="mt-1 block text-[clamp(1.65rem,8vw,2.3rem)] font-semibold" /></div><div className="flex shrink-0 gap-1"><button type="button" onClick={onOpenTransfer} className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-arta-elevated" aria-label="Transfer"><ArrowLeftRight size={17} /></button><button type="button" onClick={() => { setEditing(null); setFormOpen(true); }} className="grid min-h-11 min-w-11 place-items-center rounded-xl bg-arta-primary text-arta-primary-fg" aria-label="Tambah rekening"><Plus size={17} /></button></div></div>
      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-arta-border pt-3"><div><p className="text-xs text-arta-muted">Total aset</p><MobileMoney amount={netWorth.totalAssets} privacy={privacyMode} className="mt-1 block text-sm font-semibold" /></div><div><p className="text-xs text-arta-muted">Kewajiban</p><MobileMoney amount={netWorth.totalLiabilities} privacy={privacyMode} className="mt-1 block text-sm font-semibold" /></div></div>
    </section>
    <section className="space-y-2">{active.length ? active.map((account) => { const balance = balances[account.name]?.balance ?? Number(account.initial_balance || 0); return <article key={account.id} className="min-w-0 rounded-2xl bg-arta-surface p-4 ring-1 ring-arta-border"><div className="flex min-w-0 items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-arta-elevated"><Wallet size={18} /></span><div className="min-w-0"><h2 className="truncate text-sm font-semibold">{account.name}</h2><p className="truncate text-xs text-arta-muted">{account.institution_name || account.account_type}</p></div></div><MobileMoney amount={balance} privacy={privacyMode} className="shrink-0 text-right text-sm font-semibold" /></div><div className="mt-3 flex items-center justify-between border-t border-arta-border pt-2"><span className="inline-flex items-center gap-1 text-xs text-arta-muted"><History size={13} /> {balances[account.name]?.transactionCount ?? 0} mutasi</span><div className="flex gap-1"><button type="button" onClick={() => setAdjusting(account)} className="grid min-h-10 min-w-10 place-items-center rounded-xl text-arta-muted hover:bg-arta-elevated" aria-label="Sesuaikan saldo"><SlidersHorizontal size={15} /></button><button type="button" onClick={() => { setEditing(account); setFormOpen(true); }} className="grid min-h-10 min-w-10 place-items-center rounded-xl text-arta-muted hover:bg-arta-elevated" aria-label="Edit rekening"><Edit3 size={15} /></button><button type="button" onClick={() => archiveAccount(account.id)} className="grid min-h-10 min-w-10 place-items-center rounded-xl text-arta-muted hover:bg-arta-elevated" aria-label="Arsipkan rekening"><Archive size={15} /></button></div></div></article>; }) : <div className="rounded-2xl bg-arta-surface p-6 text-center text-sm text-arta-muted">Belum ada rekening. Tambahkan rekening pertama.</div>}</section>
    <AccountFormModal open={formOpen} onClose={() => setFormOpen(false)} editingAccount={editing} />
    {adjusting && <BalanceAdjustmentModal open={Boolean(adjusting)} account={adjusting} currentBalance={balances[adjusting.name]?.balance ?? Number(adjusting.initial_balance || 0)} onClose={() => setAdjusting(null)} />}
  </div>;
}
