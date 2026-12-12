import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ThemeProvider } from '@/hooks/useTheme';
import { ToastProvider } from '@/hooks/useToast';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { ArtaDataProvider } from '@/hooks/useArtaData';
import { AppShell, type ActivePage } from '@/components/layout/AppShell';
import { AuthPage } from '@/pages/AuthPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { TransactionsPage } from '@/pages/TransactionsPage';
import { AccountsPage } from '@/pages/AccountsPage';
import { BudgetsPage } from '@/pages/BudgetsPage';
import { GoalsPage } from '@/pages/GoalsPage';
import { RemindersPage } from '@/pages/RemindersPage';
import { GiftsPage } from '@/pages/GiftsPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { ArchivePage } from '@/pages/ArchivePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { QuickTransactionModal } from '@/components/modals/QuickTransactionModal';
import { SetupRequired } from '@/components/SetupRequired';
import { hasSupabaseConfig } from '@/config/env';
import { ArtaChat } from '@/components/ArtaChat';

function MainApp() {
  const { user, loading } = useAuth();
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [privacyMode, setPrivacyMode] = useState(false);
  const [quickEntryOpen, setQuickEntryOpen] = useState(false);
  const [quickEntryTab, setQuickEntryTab] = useState<'expense' | 'income' | 'transfer'>('expense');

  if (loading) {
    return (
      <div className="min-h-screen bg-arta-bg flex flex-col items-center justify-center text-arta-fg">
        <Loader2 className="w-6 h-6 text-arta-fg animate-spin mb-3" />
        <p className="text-xs text-arta-muted font-medium">
          Memuat Arta V2...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <ArtaDataProvider>
      <AppShell
        activePage={activePage}
        onNavigate={setActivePage}
        privacyMode={privacyMode}
        onTogglePrivacy={() => setPrivacyMode((prev) => !prev)}
        onOpenQuickEntry={() => {
          setQuickEntryTab('expense');
          setQuickEntryOpen(true);
        }}
      >
        {activePage === 'dashboard' && (
          <DashboardPage
            privacyMode={privacyMode}
            onNavigate={setActivePage}
            onOpenQuickEntry={() => {
              setQuickEntryTab('expense');
              setQuickEntryOpen(true);
            }}
          />
        )}

        {activePage === 'transactions' && (
          <TransactionsPage
            privacyMode={privacyMode}
            onOpenNewTransaction={() => {
              setQuickEntryTab('expense');
              setQuickEntryOpen(true);
            }}
          />
        )}

        {activePage === 'accounts' && (
          <AccountsPage
            privacyMode={privacyMode}
            onOpenTransfer={() => {
              setQuickEntryTab('transfer');
              setQuickEntryOpen(true);
            }}
          />
        )}

        {activePage === 'budgets' && <BudgetsPage privacyMode={privacyMode} />}
        {activePage === 'goals' && <GoalsPage privacyMode={privacyMode} />}
        {activePage === 'reminders' && <RemindersPage privacyMode={privacyMode} />}
        {activePage === 'gifts' && <GiftsPage privacyMode={privacyMode} />}
        {activePage === 'analytics' && <AnalyticsPage privacyMode={privacyMode} />}
        {activePage === 'archive' && <ArchivePage privacyMode={privacyMode} />}
        {activePage === 'settings' && (
          <SettingsPage
            privacyMode={privacyMode}
            onTogglePrivacy={() => setPrivacyMode((prev) => !prev)}
          />
        )}

        <QuickTransactionModal
          open={quickEntryOpen}
          onClose={() => setQuickEntryOpen(false)}
          defaultTab={quickEntryTab}
        />
        <ArtaChat privacyMode={privacyMode} />
      </AppShell>
    </ArtaDataProvider>
  );
}

export default function App() {
  if (!hasSupabaseConfig) return <SetupRequired />;

  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <MainApp />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
