import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import '../../src/index.css';
import { MobileAppShell } from '../../src/components/layout/MobileAppShell';
import { MobileDashboardPage } from '../../src/pages/MobileDashboardPage';
import { MobileTransactionsPage } from '../../src/pages/MobileTransactionsPage';
import { MobileAccountsPage } from '../../src/pages/MobileAccountsPage';
import { MobileAnalyticsPage } from '../../src/pages/MobileAnalyticsPage';
import { QaDataProvider } from './useArtaData';

function QaApp() {
  const [page, setPage] = useState<'dashboard' | 'transactions' | 'accounts' | 'analytics'>('dashboard');
  const [dark, setDark] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const children = page === 'dashboard'
    ? <MobileDashboardPage privacyMode={privacy} onNavigate={(next) => setPage(next === 'accounts' || next === 'transactions' || next === 'analytics' ? next : 'dashboard')} onOpenQuickEntry={() => {}} />
    : page === 'accounts'
      ? <MobileAccountsPage privacyMode={privacy} onOpenTransfer={() => {}} />
      : page === 'analytics'
        ? <MobileAnalyticsPage privacyMode={privacy} />
        : <MobileTransactionsPage privacyMode={privacy} onOpenNewTransaction={() => {}} />;
  return <div className={dark ? 'dark' : ''} data-testid="qa-root" data-platform="synthetic-android-web">
    <QaDataProvider>
      <MobileAppShell activePage={page} onNavigate={(next) => setPage(next === 'transactions' || next === 'accounts' || next === 'analytics' ? next : 'dashboard')} privacyMode={privacy} onTogglePrivacy={() => setPrivacy((value) => !value)} onOpenQuickEntry={() => {}}>{children}</MobileAppShell>
      <div className="fixed left-2 top-16 z-[200] flex gap-1 rounded-full bg-white p-1 shadow" aria-label="QA controls">
        {(['dashboard', 'transactions', 'accounts', 'analytics'] as const).map((id) => <button key={id} type="button" data-qa-page={id} onClick={() => setPage(id)} className="rounded-full px-2 py-1 text-[10px]">{id}</button>)}
        <button type="button" data-qa-theme onClick={() => setDark((value) => !value)} className="rounded-full px-2 py-1 text-[10px]">theme</button>
      </div>
    </QaDataProvider>
  </div>;
}

ReactDOM.createRoot(document.getElementById('root')!).render(<QaApp />);
