import { useEffect, useMemo, useState } from 'react';
import { Bus, Check, ChevronDown, CircleEllipsis, Clapperboard, House, Search, ShoppingBag, Utensils, X, type LucideIcon } from 'lucide-react';

const categoryIcons: Array<{ match: RegExp; icon: LucideIcon; color: string }> = [
  { match: /makanan|minuman|makan/i, icon: Utensils, color: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300' },
  { match: /transport/i, icon: Bus, color: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300' },
  { match: /belanja/i, icon: ShoppingBag, color: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300' },
  { match: /rumah|utilitas|tagihan/i, icon: House, color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' },
  { match: /hiburan/i, icon: Clapperboard, color: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300' },
];

function iconFor(category: string) { return categoryIcons.find(({ match }) => match.test(category)) ?? { icon: CircleEllipsis, color: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' }; }

export function MobileCategoryPicker({ open, categories, value, typeLabel, onChange, onClose }: { open: boolean; categories: string[]; value: string; typeLabel: string; onChange: (value: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const visible = useMemo(() => categories.filter((category) => category.toLocaleLowerCase('id').includes(query.trim().toLocaleLowerCase('id'))), [categories, query]);
  useEffect(() => {
    if (!open) return;
    const onBack = (event: Event) => { const request = event as CustomEvent<{ handled: boolean }>; onClose(); request.detail.handled = true; };
    window.addEventListener('arta:native-back-request', onBack);
    return () => window.removeEventListener('arta:native-back-request', onBack);
  }, [open, onClose]);
  useEffect(() => { if (!open) setQuery(''); }, [open]);
  if (!open) return null;
  return <div className="fixed inset-0 z-[160] flex items-end bg-black/45" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="mobile-category-title" className="flex max-h-[92dvh] w-full flex-col rounded-t-[28px] bg-arta-surface px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 shadow-lux" onClick={(event) => event.stopPropagation()}>
      <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-arta-border" />
      <div className="flex items-center justify-between">
        <div><h2 id="mobile-category-title" className="text-lg font-semibold">Pilih kategori</h2><p className="mt-0.5 text-xs text-arta-muted">Kategori {typeLabel.toLocaleLowerCase('id')}</p></div>
        <button type="button" aria-label="Tutup kategori" onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-arta-muted hover:bg-arta-elevated"><X size={19} /></button>
      </div>
      <label className="mt-4 flex min-h-11 items-center gap-2 rounded-xl bg-arta-elevated px-3"><Search size={17} className="shrink-0 text-arta-muted" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari kategori..." aria-label="Cari kategori" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-arta-muted" /></label>
      <div className="mt-3 min-h-0 max-h-[55dvh] overscroll-contain divide-y divide-arta-border overflow-y-auto" role="listbox" aria-label={`Kategori ${typeLabel}`}>
        {visible.map((category) => { const { icon: Icon, color } = iconFor(category); const selected = category === value; return <button key={category} type="button" role="option" aria-selected={selected} onClick={() => { onChange(category); onClose(); }} className="flex min-h-14 w-full items-center gap-3 text-left">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${color}`}><Icon size={18} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1 text-sm font-medium">{category}</span>
          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${selected ? 'border-arta-primary bg-arta-primary text-arta-primary-fg' : 'border-arta-border text-transparent'}`}>{selected ? <Check size={14} /> : <ChevronDown size={14} className="opacity-0" />}</span>
        </button>; })}
        {!visible.length && <p className="py-6 text-center text-sm text-arta-muted">Kategori tidak ditemukan.</p>}
      </div>
    </section>
  </div>;
}
