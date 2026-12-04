import { Download, FileJson, Moon, Sun, Eye, EyeOff, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useArtaData } from '@/hooks/useArtaData';
import { useToast } from '@/hooks/useToast';

export function SettingsPage({
  privacyMode,
  onTogglePrivacy,
}: {
  privacyMode: boolean;
  onTogglePrivacy: () => void;
}) {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { accounts, transactions, budgets, goals, reminders, gifts } = useArtaData();
  const { toast } = useToast();

  const handleExportCSV = () => {
    const headers = ['ID', 'Tanggal', 'Tipe', 'Rekening', 'Kategori', 'Nominal', 'Deskripsi'];
    const rows = transactions.map((t) => [
      t.id,
      t.transaction_date,
      t.type,
      `"${(t.account || '').replace(/"/g, '""')}"`,
      `"${(t.category || '').replace(/"/g, '""')}"`,
      t.amount,
      `"${(t.description || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arta-v2-transaksi-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast('File CSV transaksi berhasil diunduh', 'success');
  };

  const handleBackupJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 'arta-v2',
      accounts,
      transactions,
      budgets,
      goals,
      reminders,
      gifts,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arta-v2-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Backup JSON lengkap berhasil diunduh', 'success');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Profile Info */}
      <div className="p-6 sm:p-7 rounded-lux bg-arta-surface border border-arta-border shadow-lux flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-full border border-arta-border bg-arta-elevated text-arta-fg flex items-center justify-center font-bold text-sm shrink-0">
            {user?.email ? user.email.slice(0, 2).toUpperCase() : 'ME'}
          </div>
          <div className="min-w-0">
            <h1 className="font-serif text-2xl text-arta-fg truncate">
              {user?.email?.split('@')[0]}
            </h1>
            <p className="text-xs text-arta-muted truncate">{user?.email}</p>
            <p className="inline-flex items-center gap-1 text-[11px] text-arta-income font-medium mt-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Terhubung ke Supabase RLS
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={signOut}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-arta-expense/40 text-arta-expense hover:bg-arta-elevated text-xs font-semibold shrink-0 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" /> Keluar
        </button>
      </div>

      {/* Preferences */}
      <div className="p-6 sm:p-7 rounded-lux bg-arta-surface border border-arta-border shadow-lux space-y-4">
        <h3 className="font-serif text-xl text-arta-fg">Preferensi Tampilan</h3>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-xs font-semibold text-arta-fg">Tema Aplikasi</p>
            <p className="text-[11px] text-arta-muted">Pilih mode terang atau gelap</p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-control border border-arta-border text-xs font-medium text-arta-fg hover:bg-arta-elevated transition-colors"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-arta-warning" /> Mode Terang
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-arta-muted" /> Mode Gelap
              </>
            )}
          </button>
        </div>

        <div className="flex items-center justify-between py-2 border-t border-arta-border">
          <div>
            <p className="text-xs font-semibold text-arta-fg">
              Mode Privasi Saldo
            </p>
            <p className="text-[11px] text-arta-muted">
              Samarkan nominal uang saat berada di tempat umum
            </p>
          </div>
          <button
            type="button"
            onClick={onTogglePrivacy}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-control border border-arta-border text-xs font-medium text-arta-fg hover:bg-arta-elevated transition-colors"
          >
            {privacyMode ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-arta-warning" /> Saldo Tersembunyi
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-arta-fg" /> Saldo Terlihat
              </>
            )}
          </button>
        </div>
      </div>

      {/* Data & Export */}
      <div className="p-6 sm:p-7 rounded-lux bg-arta-surface border border-arta-border shadow-lux space-y-4">
        <h3 className="font-serif text-xl text-arta-fg">Ekspor &amp; Cadangan Data</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-arta-border hover:border-arta-primary text-xs font-semibold text-arta-fg transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-arta-fg" /> Ekspor Transaksi (CSV)
          </button>

          <button
            type="button"
            onClick={handleBackupJSON}
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-arta-border hover:border-arta-primary text-xs font-semibold text-arta-fg transition-colors"
          >
            <FileJson className="w-3.5 h-3.5 text-arta-income" /> Unduh Backup Lengkap (JSON)
          </button>
        </div>
      </div>
    </div>
  );
}
