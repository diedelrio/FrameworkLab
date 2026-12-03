import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { GlassCard } from './GlassCard';

export interface AuthLayoutProps {
  title: string;
  subtitle?: ReactNode;
  /** Marca o logotipo sobre la tarjeta. */
  brand?: ReactNode;
  children: ReactNode;
  /** Pie de la tarjeta: enlaces a registro, login, etc. */
  footer?: ReactNode;
  className?: string;
}

/**
 * Fondo calido con halos difusos + tarjeta de vidrio centrada.
 *
 * Mobile first: en movil la tarjeta ocupa el ancho util con margenes de 16px;
 * a partir de `sm` se limita a 26rem y se centra verticalmente.
 */
export function AuthLayout({
  title,
  subtitle,
  brand,
  children,
  footer,
  className,
}: AuthLayoutProps) {
  return (
    <main
      className={cn(
        'relative flex min-h-[100dvh] flex-col items-center justify-center',
        'overflow-hidden bg-bg px-4 py-10 sm:px-6 sm:py-12',
        className,
      )}
    >
      <BackdropHalos />

      <div className="relative w-full max-w-[26rem] animate-fl-rise">
        {brand && <div className="mb-6 flex justify-center sm:mb-8">{brand}</div>}

        <GlassCard className="rounded-sheet shadow-lift">
          <header className="mb-6 text-center sm:mb-7">
            <h1 className="text-balance text-2xl font-semibold tracking-tight text-fg sm:text-[1.75rem]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-pretty text-sm text-fg-muted">{subtitle}</p>
            )}
          </header>

          {children}
        </GlassCard>

        {footer && (
          <div className="mt-6 text-center text-sm text-fg-muted">{footer}</div>
        )}
      </div>
    </main>
  );
}

/**
 * Manchas de color desenfocadas. Son lo que el vidrio tiene detras: sin ellas
 * el `backdrop-filter` no tiene nada que difuminar y la tarjeta se ve plana.
 */
function BackdropHalos() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute -left-24 -top-24 size-[26rem] rounded-full blur-3xl animate-fl-drift sm:size-[34rem]"
        style={{ background: 'var(--fl-bg-tint-a)' }}
      />
      <div
        className="absolute -bottom-32 -right-20 size-[24rem] rounded-full blur-3xl animate-fl-drift sm:size-[32rem]"
        style={{ background: 'var(--fl-bg-tint-b)', animationDelay: '-7s' }}
      />
      <div
        className="absolute left-1/2 top-1/3 size-[18rem] -translate-x-1/2 rounded-full blur-3xl animate-fl-drift sm:size-[24rem]"
        style={{ background: 'var(--fl-bg-tint-c)', animationDelay: '-14s' }}
      />
      {/* Grano muy sutil: rompe el bandeado que deja el blur en gradientes. */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
