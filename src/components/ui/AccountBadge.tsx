import {
  Landmark,
  Wallet,
  Banknote,
  TrendingUp,
  QrCode,
  Sparkles,
  CreditCard,
  PiggyBank,
  Briefcase,
  Layers,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const ACCOUNT_ICONS = [
  { id: 'landmark', label: 'Bank', Icon: Landmark },
  { id: 'wallet', label: 'Dompet', Icon: Wallet },
  { id: 'banknote', label: 'Tunai', Icon: Banknote },
  { id: 'trending-up', label: 'Investasi', Icon: TrendingUp },
  { id: 'qr-code', label: 'E-Wallet', Icon: QrCode },
  { id: 'sparkles', label: 'Tabungan', Icon: Sparkles },
  { id: 'credit-card', label: 'Kartu Kredit', Icon: CreditCard },
  { id: 'piggy-bank', label: 'Celengan', Icon: PiggyBank },
  { id: 'briefcase', label: 'Bisnis', Icon: Briefcase },
  { id: 'layers', label: 'Lainnya', Icon: Layers },
] as const;

export const ACCOUNT_COLORS = [
  { name: 'Charcoal', hex: '#262626' },
  { name: 'Forest', hex: '#14532D' },
  { name: 'Teal', hex: '#115E59' },
  { name: 'Navy', hex: '#1E3A8A' },
  { name: 'Indigo', hex: '#3730A3' },
  { name: 'Plum', hex: '#581C87' },
  { name: 'Burgundy', hex: '#881337' },
  { name: 'Bronze', hex: '#92400E' },
  { name: 'Stone', hex: '#57534E' },
] as const;

export function AccountBadge({
  icon,
  color,
  size = 'md',
}: {
  icon?: string | null;
  color?: string | null;
  size?: 'sm' | 'md' | 'lg';
}) {
  const found = ACCOUNT_ICONS.find((item) => item.id === icon) ?? ACCOUNT_ICONS[1];
  const IconComp = found.Icon;
  const accentColor = color || '#262626';

  const dims = {
    sm: 'w-7 h-7 rounded-control',
    md: 'w-9 h-9 rounded-control',
    lg: 'w-11 h-11 rounded-card',
  }[size];

  const iconDims = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }[size];

  return (
    <div
      className={cn(
        'flex items-center justify-center shrink-0 border border-arta-border bg-arta-elevated text-arta-fg relative',
        dims
      )}
    >
      <IconComp className={iconDims} />
      <span
        className="w-2 h-2 rounded-full absolute -top-0.5 -right-0.5 border border-arta-surface"
        style={{ backgroundColor: accentColor }}
      />
    </div>
  );
}
