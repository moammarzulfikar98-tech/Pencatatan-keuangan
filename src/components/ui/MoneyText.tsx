import { cn, formatRupiah } from '@/lib/utils';

export function MoneyText({
  amount,
  privacy = false,
  signed = false,
  className,
}: {
  amount: number;
  privacy?: boolean;
  signed?: boolean;
  className?: string;
}) {
  if (privacy) {
    return (
      <span className={cn('font-numeric tracking-wider select-none', className)}>
        Rp ••••••
      </span>
    );
  }

  const prefix = signed && amount > 0 ? '+ ' : '';
  return (
    <span className={cn('font-numeric', className)}>
      {prefix}
      {formatRupiah(amount)}
    </span>
  );
}
