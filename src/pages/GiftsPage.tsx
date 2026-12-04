import { useState, type FormEvent } from 'react';
import { Plus, Gift, CheckCircle2, Clock, Trash2 } from 'lucide-react';
import { useArtaData } from '@/hooks/useArtaData';
import { MoneyText } from '@/components/ui/MoneyText';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/utils';

export function GiftsPage({ privacyMode }: { privacyMode: boolean }) {
  const { gifts, createGift, toggleGiftStatus, deleteGift } = useArtaData();

  const [createOpen, setCreateOpen] = useState(false);
  const [giftName, setGiftName] = useState('');
  const [amount, setAmount] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!giftName.trim() || !Number(amount)) return;
    setSubmitting(true);
    try {
      await createGift({
        gift_name: giftName.trim(),
        amount: Number(amount),
        category: 'Hadiah',
        event_date: eventDate || new Date().toISOString().split('T')[0],
        status: 'Belum Dibeli',
        note: note.trim() || '',
      });
      setGiftName('');
      setAmount('');
      setNote('');
      setCreateOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-7">
      <div className="bg-arta-surface border border-arta-border rounded-lux p-6 sm:p-7 shadow-lux flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-[32px] leading-tight text-arta-fg">Gift Planner</h1>
          <p className="text-xs text-arta-muted mt-0.5">
            Rencanakan anggaran hadiah untuk ulang tahun, pernikahan, atau acara spesial
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg text-xs font-semibold shadow-lux transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Tambah Rencana Hadiah
        </button>
      </div>

      {gifts.length === 0 ? (
        <EmptyState
          icon={Gift}
          title="Belum ada rencana hadiah"
          description="Catat rencana hadiah orang terdekat beserta estimasi anggarannya."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {gifts.map((g) => {
            const bought = g.status === 'Sudah Dibeli';
            return (
              <div
                key={g.id}
                className="p-6 rounded-lux bg-arta-surface border border-arta-border shadow-lux flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-control border',
                        bought
                          ? 'border-arta-income/30 text-arta-income'
                          : 'border-arta-warning/30 text-arta-warning'
                      )}
                    >
                      {bought ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {g.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteGift(g.id)}
                      className="p-1 rounded-control text-arta-muted hover:text-arta-expense transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="text-sm font-semibold text-arta-fg mt-3">
                    {g.gift_name}
                  </h3>
                  <p className="text-lg font-bold text-arta-fg mt-1">
                    <MoneyText amount={g.amount} privacy={privacyMode} />
                  </p>
                  {g.event_date && (
                    <p className="text-[11px] text-arta-muted mt-1">
                      Acara: <span className="font-numeric">{g.event_date}</span>
                    </p>
                  )}
                  {g.note && <p className="text-xs text-arta-fg-secondary mt-2">{g.note}</p>}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    toggleGiftStatus(g, bought ? 'Belum Dibeli' : 'Sudah Dibeli')
                  }
                  className="mt-4 w-full py-2 rounded-control border border-arta-border text-xs font-medium text-arta-fg hover:bg-arta-elevated transition-colors"
                >
                  {bought ? 'Tandai Belum Dibeli' : 'Tandai Sudah Dibeli'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Tambah Rencana Hadiah"
        maxWidth="sm"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Nama Hadiah / Penerima
            </label>
            <input
              type="text"
              value={giftName}
              onChange={(e) => setGiftName(e.target.value)}
              placeholder="Cth: Kado Ulang Tahun Ibu"
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg focus:outline-none focus:border-arta-primary"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Estimasi Anggaran (Rp)
            </label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="300000"
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm font-numeric font-bold text-arta-fg focus:outline-none focus:border-arta-primary"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Tanggal Acara (Opsional)
            </label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg focus:outline-none focus:border-arta-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Catatan
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Opsional"
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg focus:outline-none focus:border-arta-primary"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-control bg-arta-primary text-arta-primary-fg text-xs font-semibold"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Rencana'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
