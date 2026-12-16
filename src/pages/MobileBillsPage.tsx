import { MobileRemindersPage } from './MobileRemindersPage';

export function MobileBillsPage({ privacyMode }: { privacyMode: boolean }) {
  return <div className="mobile-page min-w-0"><MobileRemindersPage privacyMode={privacyMode} /></div>;
}
