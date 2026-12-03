import { useMemo } from 'react';
import { cn } from '../lib/cn';

export interface PasswordStrengthProps {
  value: string;
  className?: string;
}

export interface StrengthResult {
  /** 0 = vacia, 1 = debil, 2 = aceptable, 3 = buena, 4 = fuerte. */
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
}

/**
 * Heuristica deliberadamente simple: guia al usuario mientras escribe.
 * La regla que decide si la contrasena se acepta vive en el servidor.
 */
export function scorePassword(value: string): StrengthResult {
  if (!value) return { score: 0, label: '' };

  let points = 0;
  if (value.length >= 8) points += 1;
  if (value.length >= 12) points += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) points += 1;
  if (/\d/.test(value)) points += 1;
  if (/[^\w\s]/.test(value)) points += 1;

  // Una secuencia repetida larga no es fuerte por mucho que mida.
  if (/^(.)\1+$/.test(value)) points = 1;

  const score = Math.min(4, Math.max(1, points)) as 1 | 2 | 3 | 4;
  const labels: Record<1 | 2 | 3 | 4, string> = {
    1: 'Debil',
    2: 'Aceptable',
    3: 'Buena',
    4: 'Fuerte',
  };

  return { score, label: labels[score] };
}

const BAR_COLORS = ['bg-danger', 'bg-warning', 'bg-accent', 'bg-success'];

export function PasswordStrength({ value, className }: PasswordStrengthProps) {
  const { score, label } = useMemo(() => scorePassword(value), [value]);

  if (score === 0) return null;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex gap-1" aria-hidden>
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors duration-300',
              step <= score ? BAR_COLORS[score - 1] : 'bg-line',
            )}
          />
        ))}
      </div>
      <p className="text-xs text-fg-subtle" aria-live="polite">
        Seguridad de la contrasena: <span className="font-medium">{label}</span>
      </p>
    </div>
  );
}
