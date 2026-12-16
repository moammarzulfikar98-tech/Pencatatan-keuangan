import { useEffect, useState } from 'react';
import { Download, Eye, EyeOff, FileJson, LogOut, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useArtaData } from '@/hooks/useArtaData';
import { useToast } from '@/hooks/useToast';
import { readAIConsent, subscribeAIConsent, writeAIConsent } from '@/services/aiConsent';

export function MobileSettingsPage({ privacyMode, onTogglePrivacy }: { privacyMode: boolean; onTogglePrivacy: () => void }) {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { accounts, transactions, budgets, goals, reminders, gifts } = useArtaData();
  const { toast } = useToast();
  const [aiConsent, setAiConsent] = useState<'loading' | 'granted' | 'not_granted' | 'unavailable'>('loading');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user?.id) { setAiConsent('not_granted'); return; }
    readAIConsent(user.id).then((granted) => { if (active) setAiConsent(granted ? 'granted' : 'not_granted'); }).catch(() => { if (active) setAiConsent('unavailable'); });
    const unsubscribe = subscribeAIConsent((userId, granted) => { if (userId === user.id) setAiConsent(granted ? 'granted' : 'not_granted'); });
    return () => { active = false; unsubscribe(); };
  }, [user?.id]);

  const updateConsent = async (granted: boolean) => {
    if (!user?.id || busy) return;
    setBusy(true);
    try { await writeAIConsent(user.id, granted); setAiConsent(granted ? 'granted' : 'not_granted'); toast(granted ? 'Akses Arta AI diizinkan' : 'Akses Arta AI dicabut', 'success'); }
    catch { toast('Pengaturan izin gagal disimpan', 'error'); }
    finally { setBusy(false); }
  };

  const download = (content: string, name: string, type: string) => { const url = URL.createObjectURL(new Blob([content], { type })); const link = document.createElement('a'); link.href = url; link.download = name; link.click(); URL.revokeObjectURL(url); };
  const exportCSV = () => { const headers = ['ID', 'Tanggal', 'Tipe', 'Rekening', 'Kategori', 'Nominal', 'Deskripsi']; const rows = transactions.map((t) => [t.id, t.transaction_date, t.type, t.account, t.category, t.amount, t.description].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')); download([headers.join(','), ...rows].join('\n'), `arta-transaksi-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv'); toast('CSV transaksi berhasil diunduh', 'success'); };
  const backup = () => { download(JSON.stringify({ exportedAt: new Date().toISOString(), version: 'arta-v2', accounts, transactions, budgets, goals, reminders, gifts }, null, 2), `arta-backup-${new Date().toISOString().slice(0, 10)}.json`, 'application/json'); toast('Backup berhasil diunduh', 'success'); };

  const Row = ({ title, description, children }: { title: string; description: string; children: React.ReactNode }) => <div className="flex items-center justify-between gap-4 border-b border-arta-border py-4 last:border-0"><div className="min-w-0"><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-5 text-arta-muted">{description}</p></div>{children}</div>;
  const Action = ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => <button type="button" onClick={onClick} className="shrink-0 rounded-xl border border-arta-border px-3 py-2 text-xs font-semibold">{children}</button>;

  return <div className="royal-page space-y-4">
    <header className="royal-page-header"><p className="text-sm text-arta-muted">Sesuaikan pengalaman Arta.</p><h1 className="mt-1 text-2xl font-semibold">Pengaturan</h1></header>
    <section className="royal-profile-card rounded-3xl border border-arta-border bg-arta-surface p-5"><div className="flex items-center gap-3"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-arta-elevated text-sm font-bold">{user?.email?.slice(0, 2).toUpperCase() ?? 'ME'}</div><div className="min-w-0"><h1 className="font-serif text-2xl truncate">{user?.email?.split('@')[0]}</h1><p className="truncate text-xs text-arta-muted">{user?.email}</p><p className="mt-1 flex items-center gap-1 text-[11px] text-arta-income"><ShieldCheck size={13} /> Terhubung aman</p></div></div><button type="button" onClick={() => void signOut()} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-arta-expense/40 text-sm font-semibold text-arta-expense"><LogOut size={16} /> Keluar</button></section>
    <section className="rounded-3xl border border-arta-border bg-arta-surface px-5"><h2 className="pt-5 font-serif text-xl">Preferensi</h2><Row title="Tema aplikasi" description="Pilih mode terang atau gelap"><Action onClick={toggleTheme}>{theme === 'dark' ? <><Sun size={14} className="mr-1 inline" /> Terang</> : <><Moon size={14} className="mr-1 inline" /> Gelap</>}</Action></Row><Row title="Mode privasi saldo" description="Samarkan nominal di tempat umum"><Action onClick={onTogglePrivacy}>{privacyMode ? <><EyeOff size={14} className="mr-1 inline" /> Tersembunyi</> : <><Eye size={14} className="mr-1 inline" /> Terlihat</>}</Action></Row></section>
    <section className="rounded-3xl border border-arta-border bg-arta-surface px-5"><h2 className="pt-5 font-serif text-xl">Akses Arta AI</h2><p className="py-3 text-xs leading-5 text-arta-muted">Izinkan Arta AI memakai ringkasan data keuangan untuk jawaban lebih relevan. Izin dapat dicabut kapan saja.</p><Row title={aiConsent === 'granted' ? 'Akses diizinkan' : aiConsent === 'unavailable' ? 'Status tidak tersedia' : 'Akses belum diizinkan'} description="Kontrol data yang digunakan Arta AI"><Action onClick={() => void updateConsent(aiConsent !== 'granted')}>{busy ? 'Menyimpan…' : aiConsent === 'granted' ? 'Cabut akses' : 'Aktifkan'}</Action></Row></section>
    <section className="rounded-3xl border border-arta-border bg-arta-surface px-5 pb-2"><h2 className="pt-5 font-serif text-xl">Data & cadangan</h2><Row title="Ekspor transaksi" description="Unduh semua transaksi sebagai CSV"><Action onClick={exportCSV}><Download size={14} className="mr-1 inline" /> CSV</Action></Row><Row title="Backup lengkap" description="Simpan salinan data Arta sebagai JSON"><Action onClick={backup}><FileJson size={14} className="mr-1 inline" /> JSON</Action></Row></section>
  </div>;
}
