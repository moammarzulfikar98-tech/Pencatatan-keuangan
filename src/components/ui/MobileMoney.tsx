import { useState } from 'react';
import { cn, formatCompactRupiah, formatRupiah } from '@/lib/utils';

interface MobileMoneyProps {
  amount: number;
  privacy?: boolean;
  signed?: boolean;
  className?: string;
}

export function MobileMoney({ amount, privacy = false, signed = false, className }: MobileMoneyProps) {
  const [expanded, setExpanded] = useState(false);
  const compact = privacy ? 'Rp ••••••' : signed && amount > 0 ? `+ ${formatCompactRupiah(amount)}` : formatCompactRupiah(amount);
  const exact = privacy ? 'Nominal disamarkan' : signed && amount > 0 ? `+ ${formatRupiah(amount)}` : formatRupiah(amount);

  return <span className="inline-flex min-w-0 max-w-full flex-col items-start align-middle">
    <button
      type="button"
      onClick={() => setExpanded((value) => !value)}
      aria-expanded={!privacy && expanded}
      aria-label={privacy ? 'Nominal disamarkan' : `Nominal ${exact}. Ketuk untuk ${expanded ? 'menyembunyikan' : 'melihat'} detail`}
      className={cn('max-w-full whitespace-nowrap text-left font-numeric tabular-nums underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arta-primary', className)}
    >{compact}</button>
    {!privacy && expanded && <span role="status" className="max-w-full break-words text-[11px] font-normal leading-tight text-arta-muted">{exact}</span>}
  </span>;
}
