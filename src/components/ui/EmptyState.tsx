import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-lux border border-arta-border bg-arta-surface shadow-lux">
      <div className="w-11 h-11 rounded-full border border-arta-border bg-arta-elevated flex items-center justify-center text-arta-muted mb-3.5">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="font-serif text-xl text-arta-fg">{title}</h3>
      <p className="text-xs text-arta-muted mt-1.5 max-w-xs leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
