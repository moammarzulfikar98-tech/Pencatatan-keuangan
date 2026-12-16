import { useState, useEffect, type FormEvent } from 'react';
import { Capacitor } from '@capacitor/core';
import { MobileOptionPicker } from '@/components/mobile/MobileOptionPicker';
import { Banknote, Building2, Check, ChevronDown, CreditCard, Landmark, Loader2, Smartphone, WalletCards } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import { ACCOUNT_COLORS, ACCOUNT_ICONS } from '@/components/ui/AccountBadge';
import type { Account, AccountType } from '@/types/database';
import { useArtaData } from '@/hooks/useArtaData';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/lib/utils';

const ACCOUNT_TYPE_OPTIONS: Array<{ value: AccountType; label: string }> = [
  { value: 'bank', label: 'Rekening Bank' },
  { value: 'ewallet', label: 'E-Wallet / Dompet Digital' },
  { value: 'cash', label: 'Uang Tunai' },
  { value: 'savings', label: 'Tabungan' },
  { value: 'investment', label: 'Investasi' },
  { value: 'deposit', label: 'Deposito' },
  { value: 'credit_card', label: 'Kartu Kredit (Kewajiban)' },
  { value: 'other', label: 'Akun Lainnya / Custom' },
];

const INSTITUTION_SUGGESTIONS = [
  'BCA',
  'Mandiri',
  'BNI',
  'BRI',
  'SeaBank',
  'Bank Jago',
  'GoPay',
  'OVO',
  'DANA',
  'ShopeePay',
  'Bibit',
  'Stockbit',
];

interface AccountFormModalProps {
  open: boolean;
  onClose: () => void;
  editingAccount?: Account | null;
}

export function AccountFormModal({
  open,
  onClose,
  editingAccount,
}: AccountFormModalProps) {
  const { createAccount, updateAccount } = useArtaData();
  const { toast } = useToast();
  const isAndroid = Capacitor.getPlatform() === 'android';
  const accountTypeOptions = ACCOUNT_TYPE_OPTIONS.map((option) => ({ ...option, icon: option.value === 'cash' ? Banknote : option.value === 'ewallet' ? Smartphone : option.value === 'credit_card' ? CreditCard : option.value === 'bank' ? Landmark : option.value === 'savings' ? WalletCards : Building2 }));
  const institutionOptions = INSTITUTION_SUGGESTIONS.map((value) => ({ value, label: value, icon: Building2 }));

  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState<AccountType>('bank');
  const [accountTypeOpen, setAccountTypeOpen] = useState(false);
  const [institutionOpen, setInstitutionOpen] = useState(false);
  const [institutionName, setInstitutionName] = useState('');
  const [initialBalance, setInitialBalance] = useState('0');
  const [icon, setIcon] = useState('landmark');
  const [color, setColor] = useState<string>(ACCOUNT_COLORS[0].hex);
  const [notes, setNotes] = useState('');
  const [includeInNetWorth, setIncludeInNetWorth] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (editingAccount) {
        setName(editingAccount.name);
        setAccountType(editingAccount.account_type);
        setInstitutionName(editingAccount.institution_name || '');
        setInitialBalance(String(editingAccount.initial_balance ?? 0));
        setIcon(editingAccount.icon || 'landmark');
        setColor(editingAccount.color || ACCOUNT_COLORS[0].hex);
        setNotes(editingAccount.notes || '');
        setIncludeInNetWorth(editingAccount.include_in_net_worth);
      } else {
        setName('');
        setAccountType('bank');
        setInstitutionName('');
        setInitialBalance('0');
        setIcon('landmark');
        setColor(ACCOUNT_COLORS[0].hex);
        setNotes('');
        setIncludeInNetWorth(true);
      }
    }
  }, [open, editingAccount]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      toast('Nama rekening wajib diisi', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const isLiability = accountType === 'credit_card';
      if (editingAccount) {
        await updateAccount(editingAccount.id, {
          name: trimmedName,
          account_type: accountType,
          institution_name: institutionName.trim() || null,
          initial_balance: Number(initialBalance) || 0,
          icon,
          color,
          notes: notes.trim() || null,
          include_in_net_worth: includeInNetWorth,
          is_liability: isLiability,
        });
      } else {
        await createAccount({
          name: trimmedName,
          account_type: accountType,
          institution_name: institutionName.trim() || null,
          initial_balance: Number(initialBalance) || 0,
          initial_balance_date: new Date().toISOString().split('T')[0],
          currency: 'IDR',
          icon,
          color,
          notes: notes.trim() || null,
          include_in_net_worth: includeInNetWorth,
          is_liability: isLiability,
        });
      }
      onClose();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Gagal menyimpan rekening', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingAccount ? 'Edit Rekening' : 'Tambah Rekening Baru'}
      subtitle="Buat dompet atau rekening keuangan kustom sesuai kebutuhan Anda"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Nama Rekening *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Cth: BCA Utama, Tabungan Nikah"
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg placeholder:text-arta-muted focus:outline-none focus:border-arta-primary transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Jenis Akun
            </label>
            {isAndroid ? <>
              <button type="button" onClick={() => setAccountTypeOpen(true)} className="flex min-h-12 w-full items-center justify-between rounded-control border border-arta-border bg-arta-surface px-3.5 text-left text-sm text-arta-fg" aria-haspopup="dialog"><span>{ACCOUNT_TYPE_OPTIONS.find((option) => option.value === accountType)?.label}</span><ChevronDown size={16} className="text-arta-muted" /></button>
              <MobileOptionPicker open={accountTypeOpen} title="Jenis akun" subtitle="Pilih tipe rekening" value={accountType} options={accountTypeOptions} onChange={(value) => setAccountType(value as AccountType)} onClose={() => setAccountTypeOpen(false)} />
            </> : <SelectField
              value={accountType}
              onChange={(e) => setAccountType(e.target.value as AccountType)}
              className="pl-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg"
            >
              {ACCOUNT_TYPE_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </SelectField>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Institusi / Bank (Manual)
            </label>
            <input
              type="text"
              list={isAndroid ? undefined : 'institution-list'}
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              placeholder="Cth: Bank Mandiri, OVO, atau bebas"
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg placeholder:text-arta-muted focus:outline-none focus:border-arta-primary transition-colors"
            />
            {!isAndroid && <datalist id="institution-list">{INSTITUTION_SUGGESTIONS.map((inst) => <option key={inst} value={inst} />)}</datalist>}
            {isAndroid && <><button type="button" onClick={() => setInstitutionOpen(true)} className="mt-2 min-h-10 rounded-xl bg-arta-soft px-3 text-xs font-semibold text-arta-primary">Pilih saran institusi</button><MobileOptionPicker open={institutionOpen} title="Pilih institusi" subtitle="Atau ketik nama bebas di kolom manual" value={institutionName} options={institutionOptions} onChange={setInstitutionName} onClose={() => setInstitutionOpen(false)} searchable /></>}
          </div>

          <div>
            <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
              Saldo Awal (Rp)
            </label>
            <input
              type="number"
              step="any"
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm font-numeric font-semibold text-arta-fg focus:outline-none focus:border-arta-primary transition-colors"
            />
          </div>
        </div>

        {/* Icon Picker */}
        <div>
          <label className="block text-xs font-medium text-arta-fg-secondary mb-2">
            Pilih Ikon Rekening
          </label>
          <div className="grid grid-cols-5 gap-2">
            {ACCOUNT_ICONS.map((item) => {
              const IconComp = item.Icon;
              const selected = icon === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIcon(item.id)}
                  className={cn(
                    'flex flex-col items-center justify-center p-2 rounded-control border text-[10px] font-medium transition-colors',
                    selected
                      ? 'border-arta-primary bg-arta-elevated text-arta-fg'
                      : 'border-arta-border text-arta-muted hover:text-arta-fg hover:bg-arta-elevated/50'
                  )}
                >
                  <IconComp className="w-4 h-4 mb-1" />
                  <span className="truncate w-full text-center">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Color Swatches */}
        <div>
          <label className="block text-xs font-medium text-arta-fg-secondary mb-2">
            Warna Identitas Rekening
          </label>
          <div className="flex flex-wrap gap-2.5">
            {ACCOUNT_COLORS.map((c) => {
              const selected = color === c.hex;
              return (
                <button
                  key={c.hex}
                  type="button"
                  title={c.name}
                  onClick={() => setColor(c.hex)}
                  className={cn(
                    'w-7 h-7 rounded-full flex items-center justify-center transition-transform',
                    selected
                      ? 'ring-2 ring-offset-2 ring-arta-primary scale-110 ring-offset-arta-surface'
                      : 'hover:scale-105'
                  )}
                  style={{ backgroundColor: c.hex }}
                >
                  {selected && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-arta-fg-secondary mb-1.5">
            Catatan (Opsional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Cth: Rekening khusus dana darurat"
            className="w-full px-3.5 py-2.5 rounded-control border border-arta-border bg-arta-surface text-sm text-arta-fg placeholder:text-arta-muted focus:outline-none focus:border-arta-primary transition-colors"
          />
        </div>

        <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeInNetWorth}
            onChange={(e) => setIncludeInNetWorth(e.target.checked)}
            className="w-4 h-4 rounded accent-arta-primary"
          />
          <span className="text-xs font-medium text-arta-fg-secondary">
            Hitung rekening ini ke dalam Total Kekayaan Bersih (Net Worth)
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-full bg-arta-primary hover:bg-arta-primary-hover text-arta-primary-fg font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-lux"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...
            </>
          ) : editingAccount ? (
            'Simpan Perubahan'
          ) : (
            'Buat Rekening'
          )}
        </button>
      </form>
    </Modal>
  );
}
