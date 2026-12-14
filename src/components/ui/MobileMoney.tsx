import { cn, formatCompactRupiah, formatRupiah } from '@/lib/utils';

export function MobileMoney({ amount, privacy = false, signed = false, className }: { amount: number; privacy?: boolean; signed?: boolean; className?: string }) {
  const text = privacy ? 'Rp ••••••' : signed && amount > 0 ? `+ ${formatCompactRupiah(amount)}` : formatCompactRupiah(amount);
  return <span className={cn('min-w-0 max-w-full whitespace-nowrap font-numeric tabular-nums', className)} title={privacy ? undefined : formatRupiah(amount)}>{text}</span>;
}
