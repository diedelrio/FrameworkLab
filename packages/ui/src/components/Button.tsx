import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'glass' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Muestra el spinner y bloquea el boton sin cambiar su ancho. */
  loading?: boolean;
  /** Ocupa todo el ancho disponible. Por defecto si en movil. */
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: cn(
    'bg-accent text-fg-on-accent shadow-raised',
    'hover:bg-accent-hover active:bg-accent-active',
    'disabled:hover:bg-accent',
  ),
  glass: cn(
    'glass glass-sheen text-fg',
    'hover:bg-glass-strong active:translate-y-px',
  ),
  ghost: cn('text-fg-muted hover:bg-accent-tint hover:text-fg'),
  danger: cn('bg-danger text-white shadow-raised hover:brightness-110'),
};

const SIZES: Record<ButtonSize, string> = {
  // 44px de alto minimo en movil: el objetivo tactil recomendado.
  sm: 'h-10 gap-1.5 rounded-[0.75rem] px-3.5 text-sm',
  md: 'h-11 gap-2 rounded-field px-4 text-sm sm:h-12 sm:text-base',
  lg: 'h-12 gap-2 rounded-field px-5 text-base sm:h-14 sm:px-6',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = true,
    leadingIcon,
    trailingIcon,
    className,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref,
) {
  const isBlocked = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isBlocked}
      aria-busy={loading || undefined}
      className={cn(
        'relative inline-flex items-center justify-center font-medium',
        'transition-[background-color,box-shadow,transform,filter] duration-200',
        'focus-visible:focus-ring focus-visible:outline-none',
        'disabled:cursor-not-allowed disabled:opacity-55',
        'select-none touch-manipulation',
        SIZES[size],
        VARIANTS[variant],
        fullWidth ? 'w-full' : 'w-auto',
        className,
      )}
      {...props}
    >
      {/* El contenido se atenua en vez de desmontarse: el boton no salta. */}
      <span
        className={cn(
          'inline-flex items-center justify-center gap-2 transition-opacity',
          loading && 'opacity-0',
        )}
      >
        {leadingIcon}
        {children}
        {trailingIcon}
      </span>

      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <Spinner />
        </span>
      )}
    </button>
  );
});
