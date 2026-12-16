import { Capacitor } from '@capacitor/core';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { Bot, Loader2, RotateCcw, Send, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useArtaData } from '@/hooks/useArtaData';
import { canSubmitChat, createAssistantRequestPayload, isFinancialQuestion, quotaFromResponse, quotaIsExhausted, renderSimpleMarkdown, type ChatMessage } from './aiChat';
import { cn } from '@/lib/utils';
import { readAIConsent, subscribeAIConsent, writeAIConsent, type AIConsentState } from '@/services/aiConsent';

const generalSuggestions = ['Apa fungsi Arta?', 'Bagaimana cara menyusun budget?', 'Jelaskan cashflow secara sederhana.'];
const financialSuggestions = ['Keuanganku bulan ini gimana?', 'Pengeluaran terbesarku apa?', 'Apakah budgetku masih aman?', 'Bagaimana progres target tabunganku?'];
const chatApiUrl = Capacitor.getPlatform() === 'android'
  ? 'https://www.arta-keuangan.my.id/api/chat'
  : '/api/chat';

function InlineText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|`[^`]+`)/g);
  return <>{parts.map((part, index) => {
    if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__'))) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_'))) return <em key={index}>{part.slice(1, -1)}</em>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={index} className="rounded bg-arta-bg px-1.5 py-0.5 text-[0.9em]">{part.slice(1, -1)}</code>;
    return <Fragment key={index}>{part}</Fragment>;
  })}</>;
}

function MessageText({ content }: { content: string }) {
  const lines = renderSimpleMarkdown(content);
  const blocks: ReactNode[] = [];
  for (let index = 0; index < lines.length;) {
    const line = lines[index].trim();
    if (!line) { index += 1; continue; }
    if (/^#{1,3}\s+/.test(line)) {
      const level = line.match(/^#+/)?.[0].length ?? 2;
      const Heading = level === 1 ? 'h3' : 'h4';
      blocks.push(<Heading key={index} className="mt-3 text-sm font-semibold first:mt-0"><InlineText text={line.replace(/^#{1,3}\s+/, '')} /></Heading>); index += 1; continue;
    }
    if (/^>\s?/.test(line)) { blocks.push(<blockquote key={index} className="border-l-2 border-arta-border pl-3 text-arta-muted"><InlineText text={line.replace(/^>\s?/, '')} /></blockquote>); index += 1; continue; }
    if (/^\|.*\|$/.test(line) && index + 1 < lines.length && /^\|?\s*:?-{3,}/.test(lines[index + 1].trim())) {
      const rows: string[][] = [];
      while (index < lines.length && /^\|.*\|$/.test(lines[index].trim())) { rows.push(lines[index].trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim())); index += 1; if (index < lines.length && /^\|?\s*:?-{3,}/.test(lines[index].trim())) index += 1; }
      const [head, ...body] = rows;
      blocks.push(<div key={`table-${index}`} className="my-2 overflow-x-auto rounded-lg border border-arta-border"><table className="min-w-full text-left text-xs"><thead className="bg-arta-bg"><tr>{head.map((cell, cellIndex) => <th key={cellIndex} className="whitespace-nowrap px-3 py-2 font-semibold"><InlineText text={cell} /></th>)}</tr></thead><tbody>{body.map((row, rowIndex) => <tr key={rowIndex} className="border-t border-arta-border">{row.map((cell, cellIndex) => <td key={cellIndex} className="whitespace-nowrap px-3 py-2"><InlineText text={cell} /></td>)}</tr>)}</tbody></table></div>); continue;
    }
    if (/^(?:[-*+]\s+|\d+\.\s+)/.test(line)) {
      const ordered = /^\d+\.\s+/.test(line); const items: string[] = [];
      while (index < lines.length && new RegExp(ordered ? '^\\d+\\.\\s+' : '^[-*+]\\s+').test(lines[index].trim())) { items.push(lines[index].trim().replace(ordered ? /^\d+\.\s+/ : /^[-*+]\s+/, '')); index += 1; }
      const List = ordered ? 'ol' : 'ul'; blocks.push(<List key={index} className="space-y-1 pl-5">{items.map((item, itemIndex) => <li key={itemIndex} className={ordered ? 'list-decimal' : 'list-disc'}><InlineText text={item} /></li>)}</List>); continue;
    }
    blocks.push(<p key={index} className="leading-relaxed"><InlineText text={line} /></p>); index += 1;
  }
  return <div className="space-y-2 break-words">{blocks}</div>;
}

export function ArtaChat({ privacyMode, openOnMount = false, hidden = false }: { privacyMode: boolean; openOnMount?: boolean; hidden?: boolean }) {
  const { session } = useAuth();
  const { selectedPeriod } = useArtaData();
  const contextPeriod = privacyMode ? undefined : selectedPeriod;
  const [open, setOpen] = useState(openOnMount);
  useEffect(() => { if (openOnMount) setOpen(true); }, [openOnMount]);
  useEffect(() => { if (hidden) setOpen(false); }, [hidden]);
  const [consent, setConsent] = useState<AIConsentState>('loading');
  const [consentDialog, setConsentDialog] = useState(false);
  const [consentBusy, setConsentBusy] = useState(false);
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
  const pendingConsentSubmit = useRef(false);

  useEffect(() => {
    let active = true;
    activeRequest.current?.abort();
    activeRequest.current = null;
    submitRef.current = false;
    setMessages([]); setOpen(false); setConsentDialog(false); setDraft(''); setError(null); setRemainingQuota(null); setContextStatus('idle'); setLoading(false);
    if (!session?.user.id) { setConsent('not_granted'); return; }
    setConsent('loading');
    readAIConsent(session.user.id).then((granted) => { if (active) setConsent(granted ? 'granted' : 'not_granted'); }).catch(() => { if (active) setConsent('unavailable'); });
    return () => { active = false; };
  }, [session?.user.id]);

  useEffect(() => subscribeAIConsent((userId, granted) => {
    if (userId !== session?.user.id) return;
    setConsent(granted ? 'granted' : 'not_granted');
    if (!granted) { activeRequest.current?.abort(); setMessages([]); setDraft(''); setError(null); setContextStatus('idle'); }
  }), [session?.user.id]);

  async function updateConsent(granted: boolean) {
    if (!session?.user.id || consentBusy) return;
    setConsentBusy(true);
    try {
      await writeAIConsent(session.user.id, granted);
      setConsent(granted ? 'granted' : 'not_granted');
      setConsentDialog(false);
      if (!granted) { pendingConsentSubmit.current = false; activeRequest.current?.abort(); setMessages([]); setDraft(''); setError(null); setContextStatus('idle'); }
    } catch {
      setConsent('unavailable');
      setError('Pengaturan izin Arta AI tidak dapat disimpan. Coba lagi nanti.');
    } finally { setConsentBusy(false); }
  }
  const activeRequest = useRef<AbortController | null>(null);
  useEffect(() => {
    if (privacyMode) {
      activeRequest.current?.abort();
      activeRequest.current = null;
      submitRef.current = false;
      setLoading(false);
      setMessages([]);
      setError(null);
      setDraft('');
      setContextStatus('idle');
    }
  }, [privacyMode]);

  useEffect(() => {
    if (consent !== 'granted') {
      activeRequest.current?.abort();
      activeRequest.current = null;
      submitRef.current = false;
      setLoading(false);
      return;
    }
    if (pendingConsentSubmit.current) {
      pendingConsentSubmit.current = false;
      requestAnimationFrame(() => void submit());
    }
  }, [consent]);
  useEffect(() => {
    if (consent !== 'granted' || privacyMode) setContextStatus('idle');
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
    const onNativeBack = (event: Event) => {
      const request = event as CustomEvent<{ handled: boolean }>;
      closePanel();
      request.detail.handled = true;
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('arta:native-back-request', onNativeBack);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('arta:native-back-request', onNativeBack);
    };
  }, [open]);

  async function submit(retry = false) {
    const message = draft.trim();
    const existingMessage = retry ? [...messages].reverse().find((item) => item.role === 'user') : undefined;
    const outgoingText = message || existingMessage?.content || '';
    if ((consent === 'not_granted' || consent === 'unavailable') && !privacyMode && isFinancialQuestion(outgoingText)) { pendingConsentSubmit.current = true; setConsentDialog(true); return; }
    if (!canSubmitChat(outgoingText, loading, remainingQuota) || submitRef.current) return;
    submitRef.current = true; setLoading(true); setError(null); setDraft('');
    const financialRequest = consent === 'granted' && !privacyMode && Boolean(contextPeriod);
    if (financialRequest) setContextStatus('loading');
    const userMessage: ChatMessage = existingMessage ?? { id: crypto.randomUUID(), role: 'user', content: message };
    if (!existingMessage) setMessages((prev) => [...prev, userMessage]);
    const controller = new AbortController();
    activeRequest.current = controller;
    try {
      const requestMessages = existingMessage ? messages : [...messages, userMessage];
      const response = await fetch(chatApiUrl, {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}) },
        body: JSON.stringify(createAssistantRequestPayload(requestMessages, consent === 'granted', privacyMode, contextPeriod)),
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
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
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
      setDraft(message);
    }
    finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        submitRef.current = false;
        setLoading(false);
      }
    }
  }
  function clear() { setMessages([]); setError(null); setDraft(''); }
  const financialHint = consent !== 'granted' && !privacyMode && isFinancialQuestion(draft);
  const isAndroid = Capacitor.getPlatform() === 'android';

  return <>
    {!hidden && <button ref={launcherRef} type="button" onClick={() => setOpen(true)} aria-label="Buka Arta AI" className="fixed bottom-[calc(6.6rem+env(safe-area-inset-bottom))] right-4 z-40 grid h-[52px] w-[52px] place-items-center rounded-full bg-arta-primary text-arta-primary-fg shadow-lux transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arta-primary focus-visible:ring-offset-2 lg:bottom-7 lg:right-8"><Sparkles size={19} /></button>}
    {consentDialog && <div className="fixed inset-0 z-[130] grid place-items-center bg-black/45 p-4"><section role="dialog" aria-modal="true" aria-labelledby="arta-consent-title" className="w-full max-w-md space-y-4 rounded-lux border border-arta-border bg-arta-surface p-6 shadow-lux"><h2 id="arta-consent-title" className="font-serif text-2xl text-arta-fg">Aktifkan Arta AI</h2><p className="text-sm leading-relaxed text-arta-muted">Arta AI dapat memahami kondisi keuanganmu menggunakan ringkasan data yang tersedia di Arta. Ringkasan yang relevan akan dikirim ke GroqCloud untuk menghasilkan jawaban.</p><p className="text-xs text-arta-muted">Persetujuan tersimpan pada akunmu dan dapat dicabut kapan saja di Pengaturan. Privacy Mode menangguhkan akses.</p><div className="flex justify-end gap-2"><button type="button" onClick={() => { pendingConsentSubmit.current = false; setConsentDialog(false); }} className="rounded-full border border-arta-border px-4 py-2 text-xs">Nanti saja</button><button type="button" disabled={consentBusy || consent === 'unavailable'} onClick={() => void updateConsent(true)} className="rounded-full bg-arta-primary px-4 py-2 text-xs font-semibold text-arta-primary-fg disabled:opacity-50">{consentBusy ? 'Menyimpan…' : 'Izinkan dan lanjutkan'}</button></div></section></div>}
    {open && <div className="fixed inset-0 z-[110] bg-black/35 lg:bg-transparent" onClick={(event) => { if (event.target === event.currentTarget) closePanel(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="arta-ai-title" className={cn('absolute flex flex-col border border-arta-border bg-arta-surface shadow-lux', isAndroid ? 'inset-x-0 bottom-0 h-[min(88dvh,760px)] w-full rounded-t-[28px] pb-[env(safe-area-inset-bottom)]' : 'inset-x-0 bottom-0 h-[min(86dvh,760px)] rounded-t-[28px] pb-[env(safe-area-inset-bottom)] lg:inset-y-4 lg:right-6 lg:left-auto lg:bottom-auto lg:w-[420px] lg:rounded-[24px]')}>
        <header className="flex items-center justify-between border-b border-arta-border px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-arta-primary text-arta-primary-fg"><Bot size={17} /></span><div><h2 id="arta-ai-title" className="text-lg font-semibold">Arta AI</h2><p className="text-[11px] text-arta-muted">Asisten Keuangan Pribadi</p></div></div><div className="flex items-center gap-1">{consent === 'granted' && <button type="button" onClick={() => void updateConsent(false)} disabled={consentBusy} className="rounded-full px-3 py-2 text-[11px] text-arta-muted hover:bg-arta-elevated">Cabut izin</button>}<button type="button" onClick={closePanel} aria-label="Tutup Arta AI" className="rounded-full p-2 hover:bg-arta-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arta-primary"><X size={17} /></button></div></header>
        {privacyMode && <div className="flex items-center gap-2 border-b border-arta-border px-5 py-3 text-xs text-arta-muted"><ShieldCheck size={14} /> Privacy Mode aktif · Data finansial tidak dikirim</div>}{contextStatus === 'error' && <div role="status" className="border-b border-arta-border px-5 py-3 text-xs text-arta-warning">Ringkasan finansial gagal dimuat. Data finansial tidak dikirim ke AI.</div>}
        <div className="flex-1 overflow-y-auto px-5 py-4" aria-live="polite">{messages.length === 0 ? <div className="flex h-full flex-col justify-center gap-4 text-center"><p className="text-sm text-arta-muted">{privacyMode ? 'Privacy Mode aktif. Arta AI tidak mengambil atau mengirim ringkasan finansial.' : consent === 'granted' ? 'Tanyakan apa saja. Ringkasan finansial relevan digunakan setelah izin diberikan.' : 'Tanya apa saja. Untuk analisis keuangan, Arta AI akan meminta izin terlebih dahulu.'}</p><div className="flex flex-wrap justify-center gap-2">{(consent === 'granted' && !privacyMode ? financialSuggestions : generalSuggestions).map((suggestion) => <button key={suggestion} type="button" onClick={() => setDraft(suggestion)} className="rounded-full border border-arta-border px-3 py-2 text-xs hover:bg-arta-elevated">{suggestion}</button>)}</div></div> : <div className="space-y-4">{messages.map((message) => <div key={message.id} className={cn('max-w-[94%] rounded-2xl px-3.5 py-3 text-sm sm:max-w-[92%]', message.role === 'user' ? 'ml-auto bg-arta-primary text-arta-primary-fg' : 'bg-arta-elevated')}><MessageText content={message.content} /></div>)}<div ref={messagesEndRef} /></div>}{financialHint && <p className="mt-3 rounded-xl border border-arta-border bg-arta-elevated p-3 text-xs text-arta-muted">Aku bisa menganalisis ringkasan keuangan Arta. Kirim pertanyaan; aku akan meminta izin sebelum mengaksesnya.</p>}{loading && <div className="mt-4 flex items-center gap-2 text-xs text-arta-muted"><Loader2 size={14} className="animate-spin" /> Menyusun jawaban...</div>}{error && <div className="mt-4 rounded-xl border border-arta-warning/40 bg-arta-warning/10 p-3 text-xs"><p>{error}</p><button type="button" onClick={() => void submit(true)} className="mt-2 inline-flex items-center gap-1 font-semibold underline"><RotateCcw size={12} /> Coba lagi</button></div>}</div>
        <footer className="border-t border-arta-border p-4"><div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs text-arta-muted"><span className="min-w-0">{quotaIsExhausted(remainingQuota) ? 'Kuota habis' : consent === 'granted' && !privacyMode ? 'Ringkasan finansial hanya untuk pertanyaan relevan' : 'Asisten pribadi'}{remainingQuota !== null ? ` · Sisa ${remainingQuota}` : ''}</span><button type="button" onClick={clear} className="shrink-0 inline-flex items-center gap-1 whitespace-nowrap hover:text-arta-fg"><RotateCcw size={12} /> Percakapan baru</button></div><div className="flex items-end gap-2 rounded-2xl border border-arta-border bg-arta-bg p-2"><textarea ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value.slice(0, 2000))} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void submit(); } }} rows={2} placeholder="Tulis pertanyaan..." aria-label="Pesan untuk Arta AI" className="min-h-10 flex-1 resize-none bg-transparent px-2 py-1 text-sm outline-none" /><button type="button" onClick={() => void submit()} disabled={!draft.trim() || loading || quotaIsExhausted(remainingQuota)} aria-label="Kirim pesan" className="grid h-9 w-9 place-items-center rounded-full bg-arta-primary text-arta-primary-fg disabled:opacity-40"><Send size={15} /></button></div></footer>
      </section>
    </div>}
  </>;
}
