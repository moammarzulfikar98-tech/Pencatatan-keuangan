import { ArrowDownLeft, ArrowUpRight, CalendarClock, Plus, Target, ArrowLeftRight, Sparkles } from 'lucide-react';
import { useArtaData } from '@/hooks/useArtaData';
import { MobileMoney } from '@/components/ui/MobileMoney';
import type { ActivePage } from '@/components/layout/AppShell';

export function MobileDashboardPage({ privacyMode, onNavigate, onOpenQuickEntry }: { privacyMode: boolean; onNavigate: (page: ActivePage) => void; onOpenQuickEntry: () => void }) {
  const { accounts, transactions, netWorth, cashflow, balances } = useArtaData();
  const activeAccounts = accounts.filter((account) => !account.is_archived).slice(0, 3);
  const recent = transactions.slice(0, 4);
  return <div className="space-y-4">
    <div className="px-1 pt-1"><p className="text-xs font-semibold text-arta-muted">Ruang keuangan pribadi</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Ringkasan keuangan.</h1></div>
    <section className="royal-hero rounded-3xl bg-arta-primary p-5 text-arta-primary-fg shadow-lux">
      <p className="text-xs opacity-70">Kekayaan bersih</p>
      <MobileMoney amount={netWorth.netWorth} privacy={privacyMode} className="mt-1 block text-[clamp(1.8rem,9vw,2.6rem)] font-semibold tracking-tight" />
      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-arta-primary-fg/20 pt-3">
        <div><p className="text-[11px] opacity-70">Pemasukan bulan ini</p><MobileMoney amount={cashflow.income} privacy={privacyMode} className="mt-1 block text-sm font-semibold" /></div>
        <div><p className="text-[11px] opacity-70">Pengeluaran bulan ini</p><MobileMoney amount={cashflow.expense} privacy={privacyMode} className="mt-1 block text-sm font-semibold" /></div>
      </div>
    </section>

    <section className="grid grid-cols-4 gap-2">
      <button type="button" onClick={onOpenQuickEntry} className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl bg-arta-surface px-1 text-[11px] font-semibold ring-1 ring-arta-border"><Plus size={18} />Catat</button>
      <button type="button" onClick={() => onNavigate('accounts')} className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl bg-arta-surface px-1 text-[11px] font-semibold ring-1 ring-arta-border"><ArrowLeftRight size={18} />Transfer</button>
      <button type="button" onClick={() => onNavigate('goals')} className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl bg-arta-surface px-1 text-[11px] font-semibold ring-1 ring-arta-border"><Target size={18} />Target</button>
      <button type="button" onClick={() => onNavigate('reminders')} className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl bg-arta-surface px-1 text-[11px] font-semibold ring-1 ring-arta-border"><CalendarClock size={18} />Tagihan</button>
    </section>

    <section className="flex items-start gap-3 rounded-2xl bg-arta-soft p-4 text-arta-fg"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-arta-primary text-arta-primary-fg"><Sparkles size={17} /></span><div><h2 className="text-sm font-semibold">Insight keuangan</h2><p className="mt-1 text-xs leading-5 text-arta-muted">{cashflow.income >= cashflow.expense ? 'Arus kas bulan ini masih surplus. Pertahankan ritme pencatatanmu.' : 'Pengeluaran bulan ini melampaui pemasukan. Tinjau kembali transaksi terbaru.'}</p></div></section>

    <section className="rounded-3xl bg-arta-surface p-4 ring-1 ring-arta-border">
      <div className="mb-3 flex items-center justify-between"><h2 className="font-serif text-xl">Rekening</h2><button type="button" onClick={() => onNavigate('accounts')} className="min-h-11 px-2 text-xs font-semibold text-arta-muted">Lihat semua</button></div>
      <div className="space-y-2">{activeAccounts.length ? activeAccounts.map((account) => <div key={account.id} className="flex min-w-0 items-center justify-between gap-3 rounded-2xl bg-arta-elevated px-3 py-3"><span className="min-w-0 truncate text-sm">{account.name}</span><MobileMoney amount={balances[account.name]?.balance ?? Number(account.initial_balance || 0)} privacy={privacyMode} className="shrink-0 text-sm font-semibold" /></div>) : <p className="py-3 text-sm text-arta-muted">Belum ada rekening.</p>}</div>
    </section>

    <section className="rounded-3xl bg-arta-surface p-4 ring-1 ring-arta-border">
      <div className="mb-3 flex items-center justify-between"><h2 className="font-serif text-xl">Transaksi terbaru</h2><button type="button" onClick={() => onNavigate('transactions')} className="min-h-11 px-2 text-xs font-semibold text-arta-muted">Lihat semua</button></div>
      <div className="divide-y divide-arta-border">{recent.length ? recent.map((tx) => <div key={tx.id} className="flex min-w-0 items-center gap-3 py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-arta-elevated">{tx.type === 'income' ? <ArrowDownLeft size={16} className="text-arta-income" /> : <ArrowUpRight size={16} className="text-arta-expense" />}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{tx.description || tx.category}</p><p className="truncate text-xs text-arta-muted">{tx.category} · {tx.account}</p></div><MobileMoney amount={tx.type === 'income' ? tx.amount : -tx.amount} privacy={privacyMode} signed className="shrink-0 text-sm font-semibold" /></div>) : <p className="py-3 text-sm text-arta-muted">Belum ada transaksi.</p>}</div>
    </section>
  </div>;
}
