import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Une clases y deja ganar a la ultima utilidad de Tailwind en conflicto. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
