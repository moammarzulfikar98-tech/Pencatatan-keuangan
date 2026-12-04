import { useState, useRef, useEffect, type ReactNode } from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  Wallet,
  PieChart,
  Target,
  CalendarCheck,
  Gift,
  BarChart3,
  Archive,
  Settings,
  Plus,
  Moon,
  Sun,
  Eye,
  EyeOff,
  LogOut,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export type ActivePage =
  | 'dashboard'
  | 'transactions'
  | 'accounts'
  | 'budgets'
  | 'goals'
  | 'reminders'
  | 'gifts'
  | 'analytics'
  | 'archive'
  | 'settings';

interface AppShellProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  privacyMode: boolean;
  onTogglePrivacy: () => void;
  onOpenQuickEntry: () => void;
  children: ReactNode;
}

const PLANNING_ITEMS: Array<{
  id: ActivePage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'budgets', label: 'Budget Bulanan', icon: PieChart },
  { id: 'goals', label: 'Target Tabungan', icon: Target },
  { id: 'reminders', label: 'Cicilan & Tagihan', icon: CalendarCheck },
  { id: 'gifts', label: 'Gift Planner', icon: Gift },
];

const REPORT_ITEMS: Array<{
  id: ActivePage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'analytics', label: 'Analitik Finansial', icon: BarChart3 },
  { id: 'archive', label: 'Arsip Bulanan', icon: Archive },
  { id: 'settings', label: 'Pengaturan Akun', icon: Settings },
];

const ALL_NAV_ITEMS: Array<{
  id: ActivePage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Beranda', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transaksi', icon: ReceiptText },
  { id: 'accounts', label: 'Dompet & Rekening', icon: Wallet },
  ...PLANNING_ITEMS,
  ...REPORT_ITEMS,
];

export function AppShell({
  activePage,
  onNavigate,
  privacyMode,
  onTogglePrivacy,
  onOpenQuickEntry,
  children,
}: AppShellProps) {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'planning' | 'reports' | null>(null);
  const dockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectNav = (page: ActivePage) => {
    onNavigate(page);
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  const isPlanningActive = PLANNING_ITEMS.some((i) => i.id === activePage);
  const isReportActive = REPORT_ITEMS.some((i) => i.id === activePage);

  return (
    <div className="min-h-screen bg-arta-bg text-arta-fg transition-colors">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-9 pt-5 sm:pt-7 pb-[calc(9rem+env(safe-area-inset-bottom))] lg:pb-16">
        {/* LUXURY EDITORIAL HEADER + FLOATING PILL NAV DOCK */}
        <header className="flex items-center justify-between gap-4 mb-7 sm:mb-9">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelectNav('dashboard')}
            className="flex items-center gap-3 text-left group shrink-0"
          >
            <div className="w-[38px] h-[38px] rounded-full border border-arta-border bg-arta-surface shadow-lux grid place-items-center transition-transform group-hover:scale-105">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M12 3L4 20h4l4-9 4 9h4L12 3z" />
              </svg>
            </div>
            <span className="font-serif text-[28px] leading-none tracking-[-0.02em] text-arta-fg">
              Arta.
            </span>
          </button>

          {/* Desktop Floating Pill Navigation Dock */}
          <nav
            ref={dockRef}
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-1 p-1.5 rounded-full bg-arta-surface border border-arta-border shadow-lux relative"
          >
            <button
              type="button"
              onClick={() => handleSelectNav('dashboard')}
              className={cn(
                'px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors',
                activePage === 'dashboard'
                  ? 'bg-arta-primary text-arta-primary-fg'
                  : 'text-arta-muted hover:text-arta-fg'
              )}
            >
              Beranda
            </button>

            <button
              type="button"
              onClick={() => handleSelectNav('transactions')}
              className={cn(
                'px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors',
                activePage === 'transactions'
                  ? 'bg-arta-primary text-arta-primary-fg'
                  : 'text-arta-muted hover:text-arta-fg'
              )}
            >
              Transaksi
            </button>

            <button
              type="button"
              onClick={() => handleSelectNav('accounts')}
              className={cn(
                'px-3.5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors',
                activePage === 'accounts'
                  ? 'bg-arta-primary text-arta-primary-fg'
                  : 'text-arta-muted hover:text-arta-fg'
              )}
            >
              Dompet &amp; Rekening
            </button>

            {/* Perencanaan Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'planning' ? null : 'planning'))
                }
                aria-expanded={openDropdown === 'planning'}
                className={cn(
                  'inline-flex items-center gap-1 px-4 py-2 rounded-full text-[13px] font-semibold transition-colors',
                  isPlanningActive
                    ? 'bg-arta-primary text-arta-primary-fg'
                    : 'text-arta-muted hover:text-arta-fg'
                )}
              >
                Perencanaan <ChevronDown className="w-3.5 h-3.5 opacity-75" />
              </button>

              {openDropdown === 'planning' && (
                <div className="absolute left-0 top-full mt-2.5 w-52 p-1.5 rounded-card bg-arta-surface border border-arta-border shadow-lux z-40">
                  {PLANNING_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectNav(item.id)}
                        className={cn(
                          'w-full flex items-center gap-2.5 px-3 py-2 rounded-control text-xs font-medium transition-colors',
                          active
                            ? 'bg-arta-elevated text-arta-fg font-semibold'
                            : 'text-arta-muted hover:text-arta-fg hover:bg-arta-elevated/60'
                        )}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Analitik & Pengaturan Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'reports' ? null : 'reports'))
                }
                aria-expanded={openDropdown === 'reports'}
                className={cn(
                  'inline-flex items-center gap-1 px-4 py-2 rounded-full text-[13px] font-semibold transition-colors',
                  isReportActive
                    ? 'bg-arta-primary text-arta-primary-fg'
                    : 'text-arta-muted hover:text-arta-fg'
                )}
              >
                Analitik <ChevronDown className="w-3.5 h-3.5 opacity-75" />
              </button>

              {openDropdown === 'reports' && (
                <div className="absolute right-0 top-full mt-2.5 w-52 p-1.5 rounded-card bg-arta-surface border border-arta-border shadow-lux z-40">
                  {REPORT_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectNav(item.id)}
                        className={cn(
                          'w-full flex items-center gap-2.5 px-3 py-2 rounded-control text-xs font-medium transition-colors',
                          active
                            ? 'bg-arta-elevated text-arta-fg font-semibold'
                            : 'text-arta-muted hover:text-arta-fg hover:bg-arta-elevated/60'
                        )}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Header Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onTogglePrivacy}
              title={privacyMode ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
              aria-label="Toggle privasi saldo"
              className="w-[38px] h-[38px] rounded-full border border-arta-border bg-arta-surface shadow-lux grid place-items-center text-arta-fg hover:bg-arta-elevated transition-colors"
            >
              {privacyMode ? (
                <EyeOff className="w-4 h-4 text-arta-warning" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Mode terang' : 'Mode gelap'}
              aria-label="Toggle tema"
              className="w-[38px] h-[38px] rounded-full border border-arta-border bg-arta-surface shadow-lux grid place-items-center text-arta-fg hover:bg-arta-elevated transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => handleSelectNav('settings')}
              title="Pengaturan Akun"
              aria-label="Pengaturan Akun"
              className={cn(
                'hidden sm:grid w-[38px] h-[38px] rounded-full border border-arta-border bg-arta-surface shadow-lux place-items-center text-arta-fg hover:bg-arta-elevated transition-colors',
                activePage === 'settings' && 'ring-2 ring-arta-primary'
              )}
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenQuickEntry}
              className="hidden sm:inline-flex items-center gap-1.5 h-[38px] px-4 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg text-[13px] font-semibold shadow-lux transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Catat
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden w-[38px] h-[38px] rounded-full border border-arta-border bg-arta-surface shadow-lux grid place-items-center text-arta-fg"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="w-full">{children}</main>
      </div>

      {/* MOBILE FLOATING PILL DOCK */}
      <nav
        aria-label="Navigasi mobile"
        className="lg:hidden fixed bottom-3.5 left-2 right-2 sm:left-4 sm:right-4 h-14 rounded-full bg-arta-primary text-arta-primary-fg shadow-lux flex items-center justify-between px-2 sm:px-4 z-40"
      >
        <button
          type="button"
          onClick={() => handleSelectNav('dashboard')}
          className={cn(
            'px-1.5 max-[360px]:px-1 sm:px-2.5 py-1.5 text-[10.5px] max-[360px]:text-[9.5px] sm:text-xs font-semibold whitespace-nowrap rounded-full transition-opacity',
            activePage === 'dashboard' ? 'opacity-100 underline underline-offset-4' : 'opacity-75'
          )}
        >
          Beranda
        </button>

        <button
          type="button"
          onClick={() => handleSelectNav('transactions')}
          className={cn(
            'px-1.5 max-[360px]:px-1 sm:px-2.5 py-1.5 text-[10.5px] max-[360px]:text-[9.5px] sm:text-xs font-semibold whitespace-nowrap rounded-full transition-opacity',
            activePage === 'transactions' ? 'opacity-100 underline underline-offset-4' : 'opacity-75'
          )}
        >
          Transaksi
        </button>

        <button
          type="button"
          onClick={onOpenQuickEntry}
          className="px-2.5 max-[360px]:px-2 sm:px-3.5 py-1.5 rounded-full bg-arta-primary-fg text-arta-primary text-[11px] max-[360px]:text-[10px] sm:text-xs font-bold whitespace-nowrap shadow-sm active:scale-95 transition-transform"
          aria-label="Catat transaksi baru"
        >
          + Catat
        </button>

        <button
          type="button"
          onClick={() => handleSelectNav('accounts')}
          className={cn(
            'px-1.5 max-[360px]:px-1 sm:px-2.5 py-1.5 text-[10.5px] max-[360px]:text-[9.5px] sm:text-xs font-semibold whitespace-nowrap rounded-full transition-opacity',
            activePage === 'accounts' ? 'opacity-100 underline underline-offset-4' : 'opacity-75'
          )}
        >
          Dompet &amp; Rekening
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="px-1.5 max-[360px]:px-1 sm:px-2.5 py-1.5 text-[10.5px] max-[360px]:text-[9.5px] sm:text-xs font-semibold whitespace-nowrap opacity-75"
        >
          Menu
        </button>
      </nav>

      {/* MOBILE MENU SHEET */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi lengkap"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="bg-arta-surface border-t border-arta-border rounded-t-lux p-5 max-h-[82dvh] overflow-y-auto space-y-5 shadow-lux">
            <div className="flex items-center justify-between pb-3 border-b border-arta-border">
              <span className="font-serif text-2xl text-arta-fg">Menu Arta.</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-full text-arta-muted hover:text-arta-fg hover:bg-arta-elevated"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {ALL_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={cn(
                      'flex flex-col items-center justify-center p-3 rounded-wallet border text-center transition-colors',
                      active
                        ? 'bg-arta-primary text-arta-primary-fg border-arta-primary'
                        : 'bg-arta-elevated/60 border-arta-border text-arta-fg-secondary hover:text-arta-fg'
                    )}
                  >
                    <Icon className="w-4 h-4 mb-1.5" />
                    <span className="text-[11px] font-medium leading-tight line-clamp-2">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-arta-border flex items-center justify-between gap-2">
              <span className="text-xs text-arta-muted truncate">{user?.email}</span>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-arta-expense/30 text-xs font-semibold text-arta-expense hover:bg-arta-elevated"
              >
                <LogOut className="w-3.5 h-3.5" /> Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
