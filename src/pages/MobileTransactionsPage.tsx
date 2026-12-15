import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Edit3, MoreVertical, Plus, Search, Trash2 } from 'lucide-react';
import { useArtaData } from '@/hooks/useArtaData';
import { MobileMoney } from '@/components/ui/MobileMoney';
import { cn } from '@/lib/utils';
import type { Transaction } from '@/types/database';

function dateLabel(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Hari ini';
  if (date.toDateString() === yesterday.toDateString()) return 'Kemarin';
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function MobileTransactionsPage({ privacyMode, onOpenNewTransaction }: { privacyMode: boolean; onOpenNewTransaction: () => void }) {
  const { transactions, updateTransaction, deleteTransaction } = useArtaData();
  const [query, setQuery] = useState('');
  const [type, setType] = useState<'all' | 'income' | 'expense'>('all');
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const filtered = useMemo(() => transactions.filter((tx) => {
    if (type !== 'all' && tx.type !== type) return false;
    const text = `${tx.description} ${tx.category} ${tx.account}`.toLowerCase();
    return text.includes(query.toLowerCase().trim());
  }), [transactions, type, query]);
  const grouped = useMemo(() => filtered.reduce<Record<string, Transaction[]>>((groups, tx) => {
    (groups[tx.transaction_date] ||= []).push(tx);
    return groups;
  }, {}), [filtered]);
  const beginEdit = (tx: Transaction) => { setEditing(tx); setAmount(String(tx.amount)); setDescription(tx.description || ''); };
  const saveEdit = async () => { if (!editing) return; await updateTransaction(editing.id, { amount: Number(amount) || editing.amount, description: description.trim() }); setEditing(null); };
  return <div className="royal-page min-w-0 space-y-5">
    <header className="royal-page-header flex items-end justify-between gap-3"><div><p className="royal-eyebrow text-xs font-semibold uppercase tracking-[.12em] text-arta-muted">Catatan keuangan</p><h1 className="mt-1 text-[1.75rem] font-semibold tracking-tight">Transaksi</h1><p className="mt-1 text-xs text-arta-muted">{filtered.length} catatan tersaring</p></div><button type="button" onClick={onOpenNewTransaction} aria-label="Tambah transaksi" className="grid min-h-12 min-w-12 place-items-center rounded-2xl bg-arta-primary text-arta-primary-fg shadow-lux"><Plus size={19} /></button></header>
    <label className="flex min-h-11 items-center gap-2 rounded-2xl bg-arta-surface px-3 ring-1 ring-arta-border"><Search size={17} className="shrink-0 text-arta-muted" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari transaksi" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-arta-muted" /></label>
    <div className="flex gap-2 overflow-x-auto pb-1"><button type="button" onClick={() => setType('all')} className={cn('min-h-10 shrink-0 rounded-full px-4 text-xs font-semibold', type === 'all' ? 'bg-arta-primary text-arta-primary-fg' : 'bg-arta-surface text-arta-muted ring-1 ring-arta-border')}>Semua</button><button type="button" onClick={() => setType('income')} className={cn('min-h-10 shrink-0 rounded-full px-4 text-xs font-semibold', type === 'income' ? 'bg-arta-primary text-arta-primary-fg' : 'bg-arta-surface text-arta-muted ring-1 ring-arta-border')}>Pemasukan</button><button type="button" onClick={() => setType('expense')} className={cn('min-h-10 shrink-0 rounded-full px-4 text-xs font-semibold', type === 'expense' ? 'bg-arta-primary text-arta-primary-fg' : 'bg-arta-surface text-arta-muted ring-1 ring-arta-border')}>Pengeluaran</button></div>
    {Object.keys(grouped).length === 0 && <div className="rounded-2xl bg-arta-surface p-6 text-center text-sm text-arta-muted ring-1 ring-arta-border">Belum ada transaksi.</div>}
    {Object.entries(grouped).map(([date, items]) => <section key={date} className="min-w-0 rounded-2xl bg-arta-surface p-3 ring-1 ring-arta-border"><div className="mb-1 flex items-center justify-between px-1"><h2 className="text-xs font-semibold text-arta-muted">{dateLabel(date)}</h2><span className="text-[11px] text-arta-muted">{items.length} transaksi</span></div><div className="divide-y divide-arta-border">{items.map((tx) => <article key={tx.id} className="flex min-w-0 items-center gap-2.5 py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-arta-elevated">{tx.type === 'income' ? <ArrowDownLeft size={16} className="text-arta-income" /> : <ArrowUpRight size={16} className="text-arta-expense" />}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{tx.description || tx.category}</p><p className="truncate text-xs text-arta-muted">{tx.category} · {tx.account}</p></div><MobileMoney amount={tx.type === 'income' ? tx.amount : -tx.amount} privacy={privacyMode} signed className={cn('max-w-[38%] shrink text-right text-xs font-semibold', tx.type === 'income' ? 'text-arta-income' : 'text-arta-expense')} /><details className="relative shrink-0"><summary className="grid min-h-10 min-w-10 cursor-pointer list-none place-items-center rounded-xl text-arta-muted"><MoreVertical size={17} /></summary><div className="absolute right-0 top-10 z-10 grid min-w-32 gap-1 rounded-xl bg-arta-surface p-1 shadow-lux ring-1 ring-arta-border"><button type="button" onClick={() => beginEdit(tx)} className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-left text-xs"><Edit3 size={14} />Edit</button><button type="button" onClick={() => { if (window.confirm('Hapus transaksi ini?')) void deleteTransaction(tx.id); }} className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-left text-xs text-arta-expense"><Trash2 size={14} />Hapus</button></div></details></article>)}</div></section>)}
    {editing && <div className="fixed inset-0 z-[120] grid place-items-end bg-black/45 p-4"><form onSubmit={(event) => { event.preventDefault(); void saveEdit(); }} className="w-full max-w-lg space-y-3 rounded-3xl bg-arta-surface p-5 shadow-lux"><h2 className="text-lg font-semibold">Edit transaksi</h2><input value={description} onChange={(event) => setDescription(event.target.value)} aria-label="Deskripsi" className="min-h-12 w-full rounded-xl bg-arta-elevated px-3 text-sm" /><input inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} aria-label="Nominal" className="min-h-12 w-full rounded-xl bg-arta-elevated px-3 text-sm" /><div className="flex gap-2"><button type="button" onClick={() => setEditing(null)} className="min-h-12 flex-1 rounded-xl ring-1 ring-arta-border">Batal</button><button type="submit" className="min-h-12 flex-1 rounded-xl bg-arta-primary text-arta-primary-fg">Simpan</button></div></form></div>}
  </div>;
}
