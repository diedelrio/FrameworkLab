import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps {
  tone?: AlertTone;
  title?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Muestra el boton de cerrar y avisa al padre. */
  onDismiss?: () => void;
}

const TONES: Record<AlertTone, { box: string; icon: string; path: ReactNode }> = {
  info: {
    box: 'bg-info-tint text-fg border-info/25',
    icon: 'text-info',
    path: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </>
    ),
  },
  success: {
    box: 'bg-success-tint text-fg border-success/25',
    icon: 'text-success',
    path: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8.5 12 2.5 2.5 4.5-5" />
      </>
    ),
  },
  warning: {
    box: 'bg-warning-tint text-fg border-warning/25',
    icon: 'text-warning',
    path: (
      <>
        <path d="M12 4.5 21 19.5H3L12 4.5Z" />
        <path d="M12 10v4M12 17h.01" />
      </>
    ),
  },
  danger: {
    box: 'bg-danger-tint text-fg border-danger/25',
    icon: 'text-danger',
    path: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5M12 16h.01" />
      </>
    ),
  },
};

export function Alert({
  tone = 'info',
  title,
  children,
  className,
  onDismiss,
}: AlertProps) {
  const style = TONES[tone];

  return (
    <div
      // Los errores interrumpen; el resto se anuncia sin cortar al lector.
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(
        'animate-fl-fade flex gap-3 rounded-field border p-3.5 text-sm backdrop-blur-sm',
        style.box,
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn('mt-0.5 size-5 shrink-0', style.icon)}
        aria-hidden
      >
        {style.path}
      </svg>

      <div className="flex-1 space-y-0.5">
        {title && <p className="font-medium">{title}</p>}
        <div className="text-fg-muted">{children}</div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso"
          className={cn(
            'grid size-6 shrink-0 place-items-center rounded-md text-fg-subtle',
            'transition-colors hover:bg-black/5 hover:text-fg',
            'focus-visible:focus-ring focus-visible:outline-none',
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="size-3.5"
            aria-hidden
          >
            <path d="M6 6 18 18M18 6 6 18" />
          </svg>
        </button>
      )}
    </div>
  );
}
