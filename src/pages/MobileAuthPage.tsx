import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Loader2, Mail, Moon, Sun } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/hooks/useToast';

export function MobileAuthPage() {
  const { signIn, signUp } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email || !password) return toast('Email dan password wajib diisi', 'error');
    if (password.length < 6) return toast('Password minimal 6 karakter', 'error');
    setLoading(true);
    try {
      const result = mode === 'signin' ? await signIn(email, password) : await signUp(email, password);
      if (result.error) toast(result.error === 'Invalid login credentials' ? 'Email atau password salah' : result.error, 'error');
      else toast(mode === 'signin' ? 'Berhasil masuk ke Arta V2' : 'Pendaftaran berhasil! Akun langsung aktif.', 'success');
    } finally { setLoading(false); }
  };

  return (
    <main className="android-royal-navy min-h-screen bg-arta-bg px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[calc(1.25rem+env(safe-area-inset-top))] text-arta-fg">
      <header className="flex items-center justify-between">
        <button type="button" className="flex min-h-11 items-center gap-2" aria-label="Arta">
          <img src="/arta-monogram.svg" alt="" className="h-9 w-9" aria-hidden="true" /><span className="font-serif text-2xl">Arta.</span>
        </button>
        <button type="button" onClick={toggleTheme} aria-label="Ganti tema" className="grid min-h-11 min-w-11 place-items-center rounded-full border border-arta-border bg-arta-surface">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
      </header>
      <section className="mx-auto mt-10 max-w-md">
        <p className="text-xs font-semibold text-arta-muted">RUANG KEUANGAN PRIBADI</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight">{mode === 'signin' ? 'Masuk ke akun.' : 'Buat akun baru.'}</h1>
        <p className="mt-3 text-sm leading-6 text-arta-muted">Kelola rekening, anggaran, dan arus kas dalam satu ruang privat.</p>
        <div className="mt-8 grid grid-cols-2 gap-1 rounded-2xl bg-arta-elevated p-1 text-sm font-semibold">
          {([['signin', 'Masuk'], ['signup', 'Daftar']] as const).map(([value, label]) => <button key={value} type="button" onClick={() => setMode(value)} className={`min-h-12 rounded-xl ${mode === value ? 'bg-arta-primary text-arta-primary-fg' : 'text-arta-muted'}`}>{label}</button>)}
        </div>
        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <label className="block text-sm font-medium">Alamat email<div className="relative mt-2"><Mail className="absolute left-4 top-3.5 text-arta-muted" size={18} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="nama@email.com" className="min-h-12 w-full rounded-2xl border border-arta-border bg-arta-surface pl-11 pr-4 text-base outline-none focus:border-arta-primary" required /></div></label>
          <label className="block text-sm font-medium">Kata sandi<div className="relative mt-2"><Lock className="absolute left-4 top-3.5 text-arta-muted" size={18} /><input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} placeholder="Minimal 6 karakter" className="min-h-12 w-full rounded-2xl border border-arta-border bg-arta-surface pl-11 pr-12 text-base outline-none focus:border-arta-primary" required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'} className="absolute right-2 top-1.5 grid min-h-10 min-w-10 place-items-center text-arta-muted">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
          <button type="submit" disabled={loading} className="flex h-14 min-h-[3.5rem] w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-arta-primary px-4 py-3 text-sm font-semibold leading-5 text-arta-primary-fg disabled:opacity-50">{loading ? <><Loader2 size={18} className="animate-spin" /> Memproses...</> : <>{mode === 'signin' ? 'Masuk' : 'Daftar akun'} <ArrowRight size={18} /></>}</button>
        </form>
      </section>
    </main>
  );
}
