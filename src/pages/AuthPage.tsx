import { useState, type FormEvent } from 'react';
import { Lock, Mail, ArrowRight, Loader2, Eye, EyeOff, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useTheme } from '@/hooks/useTheme';

export function AuthPage() {
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast('Email dan password wajib diisi', 'error');
      return;
    }
    if (password.length < 6) {
      toast('Password minimal 6 karakter', 'error');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        const { error } = await signIn(email, password);
        if (error) {
          toast(error === 'Invalid login credentials' ? 'Email atau password salah' : error, 'error');
        } else {
          toast('Berhasil masuk ke Arta V2', 'success');
        }
      } else {
        const { error } = await signUp(email, password);
        if (error) {
          toast(error, 'error');
        } else {
          toast('Pendaftaran berhasil! Akun langsung aktif.', 'success');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-arta-bg text-arta-fg flex flex-col justify-between px-4 py-7 sm:px-9 transition-colors">
      <header className="w-full max-w-[1260px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-[38px] h-[38px] rounded-full border border-arta-border bg-arta-surface shadow-lux grid place-items-center">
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
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="w-[38px] h-[38px] rounded-full border border-arta-border bg-arta-surface shadow-lux grid place-items-center text-arta-fg hover:bg-arta-elevated transition-colors"
          aria-label="Toggle tema"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <main className="w-full max-w-[440px] mx-auto my-10 bg-arta-surface border border-arta-border rounded-lux p-7 sm:p-9 shadow-lux">
        <div className="mb-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-arta-muted mb-2">
            Personal Wealth &amp; Cash Flow
          </p>
          <h1 className="font-serif text-[36px] leading-[1.08] tracking-[-0.02em] text-arta-fg">
            {mode === 'signin' ? 'Masuk ke akun.' : 'Buat akun baru.'}
          </h1>
          <p className="text-sm text-arta-muted mt-2.5 leading-relaxed">
            Kelola rekening dinamis, anggaran, dan arus kas pribadi dalam satu ruang kerja privat.
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-full bg-arta-elevated border border-arta-border mb-6 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`py-2 rounded-full transition-colors ${
              mode === 'signin'
                ? 'bg-arta-primary text-arta-primary-fg'
                : 'text-arta-muted hover:text-arta-fg'
            }`}
          >
            Masuk Akun
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`py-2 rounded-full transition-colors ${
              mode === 'signup'
                ? 'bg-arta-primary text-arta-primary-fg'
                : 'text-arta-muted hover:text-arta-fg'
            }`}
          >
            Daftar Baru
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-arta-muted absolute left-3.5 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                autoComplete="email"
                className="w-full pl-10 pr-4 py-2.5 rounded-control bg-arta-elevated border border-arta-border text-sm text-arta-fg placeholder:text-arta-muted focus:outline-none focus:border-arta-primary transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-arta-muted absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                className="w-full pl-10 pr-10 py-2.5 rounded-control bg-arta-elevated border border-arta-border text-sm text-arta-fg placeholder:text-arta-muted focus:outline-none focus:border-arta-primary transition-colors"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-2.5 text-arta-muted hover:text-arta-fg transition-colors"
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 mt-2 shadow-lux"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Memproses...
              </>
            ) : mode === 'signin' ? (
              <>
                Masuk <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                Daftar Akun <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </main>

      <footer className="w-full max-w-[1260px] mx-auto border-t border-arta-border pt-4 flex items-center justify-between text-xs text-arta-muted">
        <span>Arta. Private Wealth Editorial</span>
        <span>Enkripsi &amp; Isolasi Supabase RLS</span>
      </footer>
    </div>
  );
}
