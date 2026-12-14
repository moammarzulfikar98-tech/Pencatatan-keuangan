import { Check, ChevronDown, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Account } from '@/types/database';

export function MobileAccountPicker({ accounts, value, onChange, label = 'Rekening' }: { accounts: Account[]; value: string; onChange: (value: string) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  const selected = accounts.find((item) => item.name === value);
  useEffect(() => {
    if (!open) return;
    const onBack = (event: Event) => { const request = event as CustomEvent<{ handled: boolean }>; setOpen(false); request.detail.handled = true; };
    window.addEventListener('arta:native-back-request', onBack);
    return () => window.removeEventListener('arta:native-back-request', onBack);
  }, [open]);
  return <>
    <div><span className="block text-xs text-arta-muted">{label}</span><button type="button" onClick={() => setOpen(true)} className="mt-2 flex min-h-12 w-full items-center gap-3 rounded-xl border border-arta-border bg-arta-surface px-3 text-left" aria-haspopup="dialog"><Wallet size={17} className="shrink-0 text-arta-muted" /><span className="min-w-0 flex-1 truncate text-sm">{selected?.name || 'Pilih rekening'}</span><ChevronDown size={16} className="shrink-0 text-arta-muted" /></button></div>
    {open && <div className="fixed inset-0 z-[140] flex items-end bg-black/45" onClick={() => setOpen(false)}><section role="dialog" aria-modal="true" aria-label={label} onClick={(event) => event.stopPropagation()} className="w-full rounded-t-[28px] bg-arta-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"><div className="mx-auto mb-4 h-1 w-10 rounded-full bg-arta-border" /><h2 className="mb-3 font-serif text-2xl">{label}</h2><div className="max-h-[45dvh] space-y-1 overflow-y-auto">{accounts.map((item) => <button type="button" key={item.id} onClick={() => { onChange(item.name); setOpen(false); }} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left hover:bg-arta-elevated"><Wallet size={16} className="shrink-0 text-arta-muted" /><span className="min-w-0 flex-1 truncate text-sm">{item.name}</span>{item.name === value && <Check size={17} className="shrink-0" />}</button>)}</div></section></div>}
  </>;
}
