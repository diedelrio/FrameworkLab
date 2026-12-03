import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface DividerProps {
  children?: ReactNode;
  className?: string;
}

/** Separador con etiqueta opcional al centro ("o", "y tambien"...). */
export function Divider({ children, className }: DividerProps) {
  if (!children) {
    return <hr className={cn('border-0 border-t border-line', className)} />;
  }

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="h-px flex-1 bg-line" />
      <span className="text-xs font-medium uppercase tracking-wider text-fg-subtle">
        {children}
      </span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
