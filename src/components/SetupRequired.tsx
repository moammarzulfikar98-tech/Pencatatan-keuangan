export function SetupRequired() {
  return (
    <main className="min-h-screen bg-arta-bg px-6 py-12 text-arta-fg sm:px-10">
      <section className="mx-auto max-w-xl rounded-card border border-arta-border bg-arta-surface p-7 shadow-lux sm:p-10">
        <p className="font-serif text-3xl">Arta.</p>
        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-arta-muted">Konfigurasi lokal diperlukan</p>
        <h1 className="mt-8 font-serif text-3xl sm:text-4xl">Supabase belum terhubung.</h1>
        <p className="mt-4 text-sm leading-6 text-arta-muted">
          Buat konfigurasi lokal sebelum menjalankan aplikasi. Kredensial tidak perlu dimasukkan ke repository.
        </p>
        <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-6 text-arta-secondary">
          <li>Salin <code>.env.example</code> menjadi <code>.env.local</code>.</li>
          <li>Isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> dari project Supabase Anda.</li>
          <li>Jalankan ulang <code>START_ARTA.bat</code> atau server Vite.</li>
        </ol>
        <p className="mt-6 rounded-control bg-arta-elevated p-4 text-xs leading-5 text-arta-muted">
          Gunakan publishable/anon key saja. Jangan gunakan <code>service_role</code> key di browser.
        </p>
      </section>
    </main>
  );
}
