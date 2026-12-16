import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import '../../src/index.css';
import { MobileAppShell } from '../../src/components/layout/MobileAppShell';
import { MobileDashboardPage } from '../../src/pages/MobileDashboardPage';
import { MobileTransactionsPage } from '../../src/pages/MobileTransactionsPage';
import { MobileAccountsPage } from '../../src/pages/MobileAccountsPage';
import { MobileAnalyticsPage } from '../../src/pages/MobileAnalyticsPage';
import { MobileMenuPage } from '../../src/pages/MobileMenuPage';
import { MobileTransactionEntry } from '../../src/components/mobile/MobileTransactionEntry';
import { QaDataProvider } from './useArtaData';

function QaApp() {
  const [page, setPage] = useState<'dashboard' | 'transactions' | 'accounts' | 'analytics' | 'menu'>('dashboard');
  const [dark, setDark] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [entryOpen, setEntryOpen] = useState(false);
  const [entryTab, setEntryTab] = useState<'expense' | 'income' | 'transfer'>('expense');
  const navigate = (next: string) => setPage(next === 'accounts' || next === 'transactions' || next === 'analytics' || next === 'menu' ? next : 'dashboard');
  const openEntry = (tab: 'expense' | 'income' | 'transfer' = 'expense') => { setEntryTab(tab); setEntryOpen(true); };
  const children = page === 'dashboard'
    ? <MobileDashboardPage privacyMode={privacy} onNavigate={navigate} onOpenQuickEntry={() => openEntry()} />
    : page === 'accounts'
      ? <MobileAccountsPage privacyMode={privacy} onOpenTransfer={() => openEntry('transfer')} />
      : page === 'analytics'
        ? <MobileAnalyticsPage privacyMode={privacy} />
        : page === 'menu'
          ? <MobileMenuPage onNavigate={navigate} />
          : <MobileTransactionsPage privacyMode={privacy} onOpenNewTransaction={() => openEntry()} />;
  return <div className={dark ? 'dark' : ''} data-testid="qa-root" data-platform="synthetic-android-web">
    <QaDataProvider>
      <MobileAppShell activePage={page} onNavigate={navigate} privacyMode={privacy} onTogglePrivacy={() => setPrivacy((value) => !value)} onOpenQuickEntry={() => openEntry()}>{children}</MobileAppShell>
      <MobileTransactionEntry open={entryOpen} defaultTab={entryTab} onClose={() => setEntryOpen(false)} />
      <div className="fixed left-2 top-16 z-[200] flex gap-1 rounded-full bg-white p-1 shadow" aria-label="QA controls">
        {(['dashboard', 'transactions', 'accounts', 'analytics', 'menu'] as const).map((id) => <button key={id} type="button" data-qa-page={id} onClick={() => setPage(id)} className="rounded-full px-2 py-1 text-[10px]">{id}</button>)}
        {(['expense', 'income', 'transfer'] as const).map((tab) => <button key={tab} type="button" data-qa-entry={tab} onClick={() => openEntry(tab)}>{tab}</button>)}
        <button type="button" data-qa-theme onClick={() => setDark((value) => !value)} className="rounded-full px-2 py-1 text-[10px]">theme</button>
      </div>
    </QaDataProvider>
  </div>;
}

ReactDOM.createRoot(document.getElementById('root')!).render(<QaApp />);
