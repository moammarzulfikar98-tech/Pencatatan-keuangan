import { Archive, CalendarClock, ChevronRight, Gift, Landmark, PieChart, Settings, Target } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import type { ActivePage } from '@/components/layout/AppShell';

const menuItems: Array<{ page: ActivePage; label: string; icon: typeof Landmark }> = [
  { page: 'accounts', label: 'Rekening & dompet', icon: Landmark },
  { page: 'goals', label: 'Target tabungan', icon: Target },
  { page: 'budgets', label: 'Anggaran', icon: PieChart },
  { page: 'reminders', label: 'Tagihan', icon: CalendarClock },
  { page: 'gifts', label: 'Rencana hadiah', icon: Gift },
  { page: 'archive', label: 'Arsip', icon: Archive },
  { page: 'settings', label: 'Pengaturan', icon: Settings },
];

export function MobileMenuPage({ onNavigate }: { onNavigate: (page: ActivePage) => void }) {
  const { user } = useAuth();
  const metadata = user?.user_metadata ?? {};
  const accountName = [metadata.full_name, metadata.name, metadata.display_name].find((item) => typeof item === 'string' && item.trim());
  const email = user?.email;

  return <div className="royal-page space-y-5">
    <header className="royal-page-header">
      <h1 className="text-[1.75rem] font-semibold tracking-tight">Menu</h1>
      <p className="mt-1 text-sm text-arta-muted">Ruang keuangan pribadi.</p>
    </header>
    <section aria-label="Profil akun" className="flex min-h-[92px] items-center gap-3 rounded-2xl border border-arta-border bg-arta-surface p-4">
      <img src="/arta-monogram.svg" alt="Arta" className="h-12 w-12 shrink-0 rounded-full" />
      <div className="min-w-0">
        <h2 className="truncate text-base font-semibold">{typeof accountName === 'string' ? accountName : 'Akun pribadi'}</h2>
        {email && <p className="truncate text-xs text-arta-muted">{email}</p>}
      </div>
    </section>
    <section aria-labelledby="menu-finance-heading">
      <h2 id="menu-finance-heading" className="mb-2 text-base font-semibold">Kelola keuangan</h2>
      <div className="divide-y divide-arta-border overflow-hidden rounded-2xl border border-arta-border bg-arta-surface px-3">
        {menuItems.map(({ page, label, icon: Icon }) => <button key={page} type="button" onClick={() => onNavigate(page)} className="flex min-h-14 w-full items-center gap-3 text-left" aria-label={label}>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#DCE8F8] text-[#2859A5] dark:bg-arta-elevated dark:text-arta-fg"><Icon size={17} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1 text-sm font-medium">{label}</span>
          <ChevronRight size={17} className="shrink-0 text-arta-muted" aria-hidden="true" />
        </button>)}
      </div>
    </section>
  </div>;
}
