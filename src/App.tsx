import { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Loader2 } from 'lucide-react';
import { ThemeProvider } from '@/hooks/useTheme';
import { ToastProvider } from '@/hooks/useToast';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { ArtaDataProvider } from '@/hooks/useArtaData';
import { AppShell, type ActivePage } from '@/components/layout/AppShell';
import { MobileAppShell } from '@/components/layout/MobileAppShell';
import { AuthPage } from '@/pages/AuthPage';
import { MobileAuthPage } from '@/pages/MobileAuthPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { MobileDashboardPage } from '@/pages/MobileDashboardPage';
import { TransactionsPage } from '@/pages/TransactionsPage';
import { MobileTransactionsPage } from '@/pages/MobileTransactionsPage';
import { AccountsPage } from '@/pages/AccountsPage';
import { MobileAccountsPage } from '@/pages/MobileAccountsPage';
import { BudgetsPage } from '@/pages/BudgetsPage';
import { GoalsPage } from '@/pages/GoalsPage';
import { RemindersPage } from '@/pages/RemindersPage';
import { GiftsPage } from '@/pages/GiftsPage';
import { MobileGiftsPage } from '@/pages/MobileGiftsPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { ArchivePage } from '@/pages/ArchivePage';
import { MobileArchivePage } from '@/pages/MobileArchivePage';
import { MobileAnalyticsPage } from '@/pages/MobileAnalyticsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { MobileSettingsPage } from '@/pages/MobileSettingsPage';
import { MobileGoalsPage } from '@/pages/MobileGoalsPage';
import { MobileBudgetsPage } from '@/pages/MobileBudgetsPage';
import { MobileBillsPage } from '@/pages/MobileBillsPage';
import { MobileMenuPage } from '@/pages/MobileMenuPage';
import { QuickTransactionModal } from '@/components/modals/QuickTransactionModal';
import { MobileTransactionEntry } from '@/components/mobile/MobileTransactionEntry';
import { SetupRequired } from '@/components/SetupRequired';
import { hasSupabaseConfig } from '@/config/env';
import { ArtaChat } from '@/components/ArtaChat';

function MainApp() {
  const { user, loading } = useAuth();
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [privacyMode, setPrivacyMode] = useState(false);
  const [quickEntryOpen, setQuickEntryOpen] = useState(false);
  const [quickEntryTab, setQuickEntryTab] = useState<'expense' | 'income' | 'transfer'>('expense');

  if (loading) return <div className="flex min-h-screen flex-col items-center justify-center bg-arta-bg text-arta-fg"><Loader2 className="mb-3 h-6 w-6 animate-spin" /><p className="text-xs font-medium text-arta-muted">Memuat Arta V2...</p></div>;
  if (!user) return Capacitor.getPlatform() === 'android' ? <MobileAuthPage /> : <AuthPage />;

  const openQuickEntry = (tab: 'expense' | 'income' | 'transfer' = 'expense') => {
    setQuickEntryTab(tab);
    setQuickEntryOpen(true);
  };

  const pageContent = (
    <>
      {activePage === 'dashboard' && (Capacitor.getPlatform() === 'android' ? <MobileDashboardPage privacyMode={privacyMode} onNavigate={setActivePage} onOpenQuickEntry={() => openQuickEntry()} /> : <DashboardPage privacyMode={privacyMode} onNavigate={setActivePage} onOpenQuickEntry={() => openQuickEntry()} />)}
      {activePage === 'transactions' && (Capacitor.getPlatform() === 'android' ? <MobileTransactionsPage privacyMode={privacyMode} onOpenNewTransaction={() => openQuickEntry()} /> : <TransactionsPage privacyMode={privacyMode} onOpenNewTransaction={() => openQuickEntry()} />)}
      {activePage === 'accounts' && (Capacitor.getPlatform() === 'android' ? <MobileAccountsPage privacyMode={privacyMode} onOpenTransfer={() => openQuickEntry('transfer')} /> : <AccountsPage privacyMode={privacyMode} onOpenTransfer={() => openQuickEntry('transfer')} />)}
      {activePage === 'budgets' && (Capacitor.getPlatform() === 'android' ? <MobileBudgetsPage privacyMode={privacyMode} /> : <BudgetsPage privacyMode={privacyMode} />)}
      {activePage === 'goals' && (Capacitor.getPlatform() === 'android' ? <MobileGoalsPage privacyMode={privacyMode} /> : <GoalsPage privacyMode={privacyMode} />)}
      {activePage === 'reminders' && (Capacitor.getPlatform() === 'android' ? <MobileBillsPage privacyMode={privacyMode} /> : <RemindersPage privacyMode={privacyMode} />)}
      {activePage === 'gifts' && (Capacitor.getPlatform() === 'android' ? <MobileGiftsPage privacyMode={privacyMode} /> : <GiftsPage privacyMode={privacyMode} />)}
      {activePage === 'analytics' && (Capacitor.getPlatform() === 'android' ? <MobileAnalyticsPage privacyMode={privacyMode} /> : <AnalyticsPage privacyMode={privacyMode} />)}
      {activePage === 'archive' && (Capacitor.getPlatform() === 'android' ? <MobileArchivePage privacyMode={privacyMode} /> : <ArchivePage privacyMode={privacyMode} />)}
      {activePage === 'settings' && (Capacitor.getPlatform() === 'android' ? <MobileSettingsPage privacyMode={privacyMode} onTogglePrivacy={() => setPrivacyMode((prev) => !prev)} /> : <SettingsPage privacyMode={privacyMode} onTogglePrivacy={() => setPrivacyMode((prev) => !prev)} />)}
      {activePage === 'menu' && Capacitor.getPlatform() === 'android' && <MobileMenuPage onNavigate={setActivePage} />}
      {Capacitor.getPlatform() === 'android' ? <MobileTransactionEntry open={quickEntryOpen} onClose={() => setQuickEntryOpen(false)} defaultTab={quickEntryTab} /> : <QuickTransactionModal open={quickEntryOpen} onClose={() => setQuickEntryOpen(false)} defaultTab={quickEntryTab} />}
      <ArtaChat privacyMode={privacyMode} hidden={Capacitor.getPlatform() === 'android' && quickEntryOpen} />
    </>
  );

  const shellProps = {
    activePage,
    onNavigate: setActivePage,
    privacyMode,
    onTogglePrivacy: () => setPrivacyMode((prev) => !prev),
    onOpenQuickEntry: () => openQuickEntry(),
    children: pageContent,
  };

  return <ArtaDataProvider>{Capacitor.getPlatform() === 'android' ? <MobileAppShell {...shellProps} /> : <AppShell {...shellProps} />}</ArtaDataProvider>;
}

export default function App() {
  if (!hasSupabaseConfig) return <SetupRequired />;
  return <ThemeProvider><ToastProvider><AuthProvider><MainApp /></AuthProvider></ToastProvider></ThemeProvider>;
}
