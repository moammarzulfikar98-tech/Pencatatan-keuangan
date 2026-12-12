import { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, RotateCcw, Send, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useArtaData } from '@/hooks/useArtaData';
import { canSubmitChat, createAssistantRequestPayload, isFinancialQuestion, quotaFromResponse, quotaIsExhausted, renderSimpleMarkdown, type ChatMessage } from './aiChat';
import { cn } from '@/lib/utils';

const generalSuggestions = ['Apa fungsi Arta?', 'Bagaimana cara menyusun budget?', 'Jelaskan cashflow secara sederhana.'];
const financialSuggestions = ['Keuanganku bulan ini gimana?', 'Pengeluaran terbesarku apa?', 'Apakah budgetku masih aman?', 'Bagaimana progres target tabunganku?'];

function MessageText({ content }: { content: string }) {
  return <div className="space-y-1">{renderSimpleMarkdown(content).map((line, index) => <p key={index}>{line.split(/(\*\*[^*]+\*\*)/g).map((part, i) => part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part)}</p>)}</div>;
}

export function ArtaChat({ privacyMode }: { privacyMode: boolean }) {
  const { session } = useAuth();
  const { selectedPeriod } = useArtaData();
  const contextPeriod = privacyMode ? undefined : selectedPeriod;
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remainingQuota, setRemainingQuota] = useState<number | null>(null);
  const [contextStatus, setContextStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const submitRef = useRef(false);

  useEffect(() => {
    if (!session) { setMessages([]); setConsent(false); setOpen(false); setDraft(''); setError(null); setRemainingQuota(null); setContextStatus('idle'); }
  }, [session]);
  useEffect(() => {
    if (privacyMode) {
      setConsent(false);
      setMessages([]);
      setError(null);
      setDraft('');
      setContextStatus('idle');
    }
  }, [privacyMode]);
  useEffect(() => {
    if (!consent || privacyMode) setContextStatus('idle');
  }, [consent, privacyMode]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, loading, error]);
  function closePanel() {
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') closePanel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  async function submit(retry = false) {
    const message = draft.trim();
    const existingMessage = retry ? [...messages].reverse().find((item) => item.role === 'user') : undefined;
    if (!canSubmitChat(message || existingMessage?.content || '', loading, remainingQuota) || submitRef.current) return;
    submitRef.current = true; setLoading(true); setError(null); setDraft('');
    const financialRequest = consent && !privacyMode && Boolean(contextPeriod);
    if (financialRequest) setContextStatus('loading');
    const userMessage: ChatMessage = existingMessage ?? { id: crypto.randomUUID(), role: 'user', content: message };
    if (!existingMessage) setMessages((prev) => [...prev, userMessage]);
    try {
      const requestMessages = existingMessage ? messages : [...messages, userMessage];
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
        body: JSON.stringify(createAssistantRequestPayload(requestMessages, consent, privacyMode, contextPeriod)),
      });
      if (!response.ok) {
        if (response.status === 429) {
          const data = await response.json().catch(() => ({}));
          const remaining = quotaFromResponse(response.status, data);
          if (remaining !== null) setRemainingQuota(remaining);
          throw new Error('Kuota Arta AI hari ini telah habis. Kamu tetap bisa menggunakan seluruh fitur utama Arta.');
        }
        if (response.status === 401) throw new Error('Sesi login berakhir. Masuk kembali untuk memakai Arta AI.');
        if (financialRequest && response.status >= 500) { setContextStatus('error'); throw new Error('Ringkasan keuangan belum tersedia. Data finansial tidak dikirim ke AI.'); }
        if (response.status === 503) throw new Error('Arta AI belum tersedia karena konfigurasi server belum lengkap.');
        throw new Error('Arta AI sedang mengalami gangguan. Coba lagi sebentar.');
      }
      const data = await response.json() as { reply?: string; message?: string; remaining?: number };
      if (typeof data.remaining === 'number') setRemainingQuota(data.remaining);
      if (financialRequest) setContextStatus('ready');
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'assistant', content: data.reply || data.message || 'Tidak ada jawaban.' }]);
    } catch (err) { setError(err instanceof Error ? err.message : 'Terjadi kesalahan.'); setDraft(message); }
    finally { submitRef.current = false; setLoading(false); }
  }
  function clear() { setMessages([]); setError(null); setDraft(''); }
  function revokeConsent() {
    setConsent(false);
    setMessages([]);
    setError(null);
    setDraft('');
    setContextStatus('idle');
  }
  const financialHint = !consent && !privacyMode && isFinancialQuestion(draft);

  return <>
    <button ref={launcherRef} type="button" onClick={() => setOpen(true)} aria-label="Buka Arta AI" className="fixed bottom-20 right-4 lg:bottom-7 lg:right-8 z-40 flex items-center gap-2 rounded-full bg-arta-primary px-4 py-3 text-sm font-semibold text-arta-primary-fg shadow-lux hover:scale-[1.02] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arta-primary focus-visible:ring-offset-2"><Sparkles size={16} /> Arta AI</button>
    {open && <div className="fixed inset-0 z-[110] bg-black/35 lg:bg-transparent" onClick={(event) => { if (event.target === event.currentTarget) closePanel(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="arta-ai-title" className="absolute inset-x-0 bottom-0 flex h-[min(86dvh,760px)] flex-col rounded-t-[28px] pb-[env(safe-area-inset-bottom)] border border-arta-border bg-arta-surface shadow-lux lg:inset-y-4 lg:right-6 lg:left-auto lg:bottom-auto lg:w-[420px] lg:rounded-[24px]">
        <header className="flex items-center justify-between border-b border-arta-border px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-arta-primary text-arta-primary-fg"><Bot size={17} /></span><div><h2 id="arta-ai-title" className="font-serif text-xl">Arta AI</h2><p className="text-[11px] text-arta-muted">{consent && !privacyMode ? 'Financial Assistant' : 'General Assistant'}</p></div></div><button type="button" onClick={closePanel} aria-label="Tutup Arta AI" className="rounded-full p-2 hover:bg-arta-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arta-primary"><X size={17} /></button></header>
        <div className="flex items-center justify-between border-b border-arta-border px-5 py-3 text-xs"><span className="flex items-center gap-2 text-arta-muted"><ShieldCheck size={14} /> {consent ? contextStatus === 'ready' ? `Konteks siap · ${contextPeriod}` : contextStatus === 'error' ? 'Konteks gagal dimuat' : 'Izin konteks aktif' : 'Tidak ada konteks finansial'}</span><label className="flex min-h-11 cursor-pointer items-center gap-2 text-arta-fg"><input type="checkbox" checked={consent} onChange={(e) => e.target.checked ? setConsent(true) : revokeConsent()} className="h-4 w-4 accent-arta-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arta-primary" /> Izinkan konteks</label></div>
        <div className="flex-1 overflow-y-auto px-5 py-4" aria-live="polite">{messages.length === 0 ? <div className="flex h-full flex-col justify-center gap-4 text-center"><p className="text-sm text-arta-muted">{consent ? 'Konteks finansial aktif. Ringkasan dikirim ke provider AI untuk menjawab pertanyaanmu.' : 'Tanya apa saja dalam mode umum. Aktifkan izin konteks jika ingin insight berbasis data Arta.'}</p><div className="flex flex-wrap justify-center gap-2">{(consent ? financialSuggestions : generalSuggestions).map((suggestion) => <button key={suggestion} type="button" onClick={() => setDraft(suggestion)} className="rounded-full border border-arta-border px-3 py-2 text-xs hover:bg-arta-elevated">{suggestion}</button>)}</div></div> : <div className="space-y-4">{messages.map((message) => <div key={message.id} className={cn('max-w-[88%] rounded-2xl px-3.5 py-3 text-sm', message.role === 'user' ? 'ml-auto bg-arta-primary text-arta-primary-fg' : 'bg-arta-elevated')}><MessageText content={message.content} /></div>)}<div ref={messagesEndRef} /></div>}{financialHint && <p className="mt-3 rounded-xl border border-arta-border bg-arta-elevated p-3 text-xs text-arta-muted">Aku bisa menganalisis data Arta. Aktifkan <strong>Izinkan konteks</strong> agar jawabanku lebih relevan.</p>}{loading && <div className="mt-4 flex items-center gap-2 text-xs text-arta-muted"><Loader2 size={14} className="animate-spin" /> Menyusun jawaban...</div>}{error && <div className="mt-4 rounded-xl border border-arta-warning/40 bg-arta-warning/10 p-3 text-xs"><p>{error}</p><button type="button" onClick={() => void submit(true)} className="mt-2 inline-flex items-center gap-1 font-semibold underline"><RotateCcw size={12} /> Coba lagi</button></div>}</div>
        <footer className="border-t border-arta-border p-4"><div className="mb-3 flex justify-between text-xs text-arta-muted"><span>{quotaIsExhausted(remainingQuota) ? 'Kuota habis' : consent ? 'Insight berbasis metrik ringkas' : 'Mode umum'}{remainingQuota !== null ? ` · Sisa ${remainingQuota}` : ''}</span><button type="button" onClick={clear} className="inline-flex items-center gap-1 hover:text-arta-fg"><RotateCcw size={12} /> Percakapan baru</button></div><div className="flex items-end gap-2 rounded-2xl border border-arta-border bg-arta-bg p-2"><textarea ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value.slice(0, 2000))} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void submit(); } }} rows={2} placeholder="Tulis pertanyaan..." aria-label="Pesan untuk Arta AI" className="min-h-10 flex-1 resize-none bg-transparent px-2 py-1 text-sm outline-none" /><button type="button" onClick={() => void submit()} disabled={!draft.trim() || loading || quotaIsExhausted(remainingQuota)} aria-label="Kirim pesan" className="grid h-9 w-9 place-items-center rounded-full bg-arta-primary text-arta-primary-fg disabled:opacity-40"><Send size={15} /></button></div></footer>
      </section>
    </div>}
  </>;
}
