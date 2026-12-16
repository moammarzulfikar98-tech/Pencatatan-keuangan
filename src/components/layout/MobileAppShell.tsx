import { useEffect, type ReactNode } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { BarChart3, Eye, EyeOff, Home, Menu, Moon, Plus, ReceiptText, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import type { ActivePage } from './AppShell';

const MOBILE_DOCK_CLEARANCE = '0.625rem';

interface MobileAppShellProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  privacyMode: boolean;
  onTogglePrivacy: () => void;
  onOpenQuickEntry: () => void;
  children: ReactNode;
}

const primaryItems: Array<{ id: ActivePage; label: string; icon: typeof Home }> = [
  { id: 'dashboard', label: 'Beranda', icon: Home },
  { id: 'transactions', label: 'Transaksi', icon: ReceiptText },
  { id: 'analytics', label: 'Analitik', icon: BarChart3 },
];

const pageLabels: Partial<Record<ActivePage, string>> = {
  dashboard: 'Ringkasan', transactions: 'Transaksi', accounts: 'Rekening', analytics: 'Analitik', ai: 'Arta AI',
  budgets: 'Anggaran', goals: 'Target tabungan', reminders: 'Tagihan', gifts: 'Rencana hadiah',
  archive: 'Arsip bulanan', settings: 'Pengaturan', menu: 'Menu',
};

export function MobileAppShell({ activePage, onNavigate, privacyMode, onTogglePrivacy, onOpenQuickEntry, children }: MobileAppShellProps) {
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (Capacitor.getPlatform() !== 'android') return;
    let handle: { remove: () => Promise<void> } | undefined;
    void CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      const request = new CustomEvent('arta:native-back-request', { detail: { handled: false } });
      window.dispatchEvent(request);
      if (request.detail.handled) return;
      if (!canGoBack) void CapacitorApp.exitApp();
    }).then((entry) => { handle = entry; });
    return () => { void handle?.remove(); };
  }, []);

  const navigate = (page: ActivePage) => onNavigate(page);

  return (
    <div className="android-royal-navy min-h-screen bg-arta-bg text-arta-fg">
      <header className="sticky top-0 z-30 border-b border-arta-border/70 bg-arta-bg/95 px-4 pb-3 pt-[calc(0.8rem+env(safe-area-inset-top))] backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => navigate('dashboard')} className="flex min-h-11 items-center gap-2.5 text-left" aria-label="Ke Beranda">
            <span className="grid h-9 w-9 place-items-center">
              <img src="/arta-monogram.svg" alt="" className="h-9 w-9" aria-hidden="true" />
            </span>
            <span><span className="block font-serif text-[22px] leading-none">Arta.</span><span className="text-[10px] text-arta-muted">{pageLabels[activePage]}</span></span>
          </button>
          <div className="flex items-center gap-1">
            <button type="button" onClick={onTogglePrivacy} aria-label={privacyMode ? 'Tampilkan saldo' : 'Sembunyikan saldo'} className="grid min-h-11 min-w-11 place-items-center rounded-full text-arta-muted hover:bg-arta-elevated">{privacyMode ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            <button type="button" onClick={toggleTheme} aria-label="Ganti tema" className="grid min-h-11 min-w-11 place-items-center rounded-full text-arta-muted hover:bg-arta-elevated">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl px-4 pb-[calc(9rem+env(safe-area-inset-bottom))] pt-5">{children}</main>

      <nav aria-label="Navigasi utama Android" style={{ paddingBottom: `calc(${MOBILE_DOCK_CLEARANCE} + env(safe-area-inset-bottom))` }} className="fixed inset-x-0 bottom-0 z-30 px-3 pb-1">
        <div className="mx-auto grid max-w-2xl grid-cols-5 items-end gap-1 rounded-[24px] border border-arta-border bg-arta-surface/95 px-2 pt-2 shadow-lux backdrop-blur-xl">
          {primaryItems.slice(0, 2).map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => navigate(id)} aria-current={activePage === id ? 'page' : undefined} className={cn('flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px]', activePage === id ? 'bg-arta-elevated font-semibold text-arta-fg' : 'text-arta-muted')}><Icon size={18} />{label}</button>)}
          <button type="button" onClick={onOpenQuickEntry} aria-label="Catat transaksi" className="-mt-5 flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl bg-arta-primary px-3 text-[10px] font-semibold text-arta-primary-fg shadow-lux"><Plus size={20} />Catat</button>
          {primaryItems.slice(2).map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => navigate(id)} aria-current={activePage === id ? 'page' : undefined} className={cn('flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px]', activePage === id ? 'bg-arta-elevated font-semibold text-arta-fg' : 'text-arta-muted')}><Icon size={18} />{label}</button>)}
          <button type="button" onClick={() => navigate('menu')} aria-current={activePage === 'menu' ? 'page' : undefined} className={cn('flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[10px]', activePage === 'menu' ? 'bg-arta-elevated font-semibold text-arta-fg' : 'text-arta-muted')}><Menu size={18} />Menu</button>
        </div>
      </nav>
    </div>
  );
}
