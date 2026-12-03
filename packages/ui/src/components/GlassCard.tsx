import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

export type GlassIntensity = 'soft' | 'default' | 'strong';

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Cuanto vidrio: `soft` para paneles anidados, `strong` para lo principal. */
  intensity?: GlassIntensity;
  /** Anade padding interior. Desactivalo si la tarjeta lleva secciones propias. */
  padded?: boolean;
  children?: ReactNode;
}

const INTENSITIES: Record<GlassIntensity, string> = {
  soft: 'glass-soft',
  default: 'glass',
  strong: 'glass-strong',
};

/**
 * Superficie base del sistema. Todo lo que "flota" sobre el fondo calido
 * pasa por aqui, de modo que el grosor del vidrio sea consistente.
 */
export function GlassCard({
  intensity = 'default',
  padded = true,
  className,
  children,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        'glass-sheen rounded-card',
        INTENSITIES[intensity],
        // El padding crece con la pantalla: en movil el aire cuesta caro.
        padded && 'p-6 sm:p-8',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
