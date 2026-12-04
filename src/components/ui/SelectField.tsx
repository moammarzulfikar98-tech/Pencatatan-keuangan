import type { SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  wrapperClassName?: string;
}

export function SelectField({
  className,
  wrapperClassName,
  children,
  ...props
}: SelectFieldProps) {
  return (
    <div className={cn('relative', wrapperClassName)}>
      <select
        {...props}
        className={cn(
          'appearance-none w-full pr-9 cursor-pointer focus:outline-none focus:border-arta-primary transition-colors',
          className
        )}
      >
        {children}
      </select>
      <ChevronDown
        className="w-4 h-4 text-arta-muted pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
        aria-hidden="true"
      />
    </div>
  );
}
