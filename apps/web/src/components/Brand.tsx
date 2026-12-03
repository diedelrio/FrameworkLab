import { cn } from '@frameworklab/ui';

export interface BrandProps {
  className?: string;
  /** Oculta el nombre y deja solo la marca grafica. */
  markOnly?: boolean;
}

export function Brand({ className, markOnly = false }: BrandProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="glass glass-sheen grid size-10 place-items-center rounded-[0.875rem]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5 text-accent"
          aria-hidden
        >
          <path d="M12 3 20 7.5v9L12 21 4 16.5v-9L12 3Z" />
          <path d="M12 12 20 7.5M12 12v9M12 12 4 7.5" />
        </svg>
      </span>
      {!markOnly && (
        <span className="text-lg font-semibold tracking-tight text-fg">
          FrameworkLab
        </span>
      )}
    </span>
  );
}
