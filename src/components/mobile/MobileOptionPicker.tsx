import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Search, X, type LucideIcon } from 'lucide-react';

export function MobileOptionPicker({ open, title, subtitle, value, options, onChange, onClose, searchable = false }: { open: boolean; title: string; subtitle?: string; value: string; options: Array<{ value: string; label: string; icon?: LucideIcon }>; onChange: (value: string) => void; onClose: () => void; searchable?: boolean }) {
  const [query, setQuery] = useState('');
  const visible = useMemo(() => options.filter((item) => `${item.label} ${item.value}`.toLocaleLowerCase('id').includes(query.trim().toLocaleLowerCase('id'))), [options, query]);
  useEffect(() => { if (!open) setQuery(''); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onBack = (event: Event) => { const request = event as CustomEvent<{ handled: boolean }>; onClose(); request.detail.handled = true; };
    window.addEventListener('arta:native-back-request', onBack);
    return () => window.removeEventListener('arta:native-back-request', onBack);
  }, [open, onClose]);
  if (!open) return null;
  return <div className="fixed inset-0 z-[160] flex items-end bg-black/45" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="mobile-option-title" className="flex max-h-[88dvh] w-full flex-col rounded-t-[28px] bg-arta-surface px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 shadow-lux" onClick={(event) => event.stopPropagation()}>
      <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-arta-border" />
      <div className="flex items-center justify-between"><div><h2 id="mobile-option-title" className="text-lg font-semibold">{title}</h2>{subtitle && <p className="mt-0.5 text-xs text-arta-muted">{subtitle}</p>}</div><button type="button" aria-label={`Tutup ${title}`} onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full text-arta-muted"><X size={19} /></button></div>
      {searchable && <label className="mt-4 flex min-h-11 items-center gap-2 rounded-xl bg-arta-elevated px-3"><Search size={17} className="shrink-0 text-arta-muted" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari..." aria-label={`Cari ${title}`} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-arta-muted" /></label>}
      <div className="mt-3 max-h-[55dvh] divide-y divide-arta-border overflow-y-auto" role="listbox" aria-label={title}>{visible.map((item) => { const Icon = item.icon ?? ChevronDown; const selected = item.value === value; return <button type="button" role="option" aria-selected={selected} key={item.value} onClick={() => { onChange(item.value); onClose(); }} className="flex min-h-14 w-full items-center gap-3 text-left"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-arta-soft text-arta-primary"><Icon size={18} /></span><span className="min-w-0 flex-1 text-sm font-medium">{item.label}</span><span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${selected ? 'border-arta-primary bg-arta-primary text-arta-primary-fg' : 'border-arta-border text-transparent'}`}>{selected && <Check size={14} />}</span></button>; })}</div>
    </section>
  </div>;
}
