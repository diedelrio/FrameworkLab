import { useCallback, useState, type ComponentType, type ReactNode } from 'react';

/**
 * Los formularios no saben si navegan con `next/link`, `react-router` o un
 * `<a>` normal. El consumidor inyecta el componente y ellos solo pasan `href`.
 */
export type LinkLike = ComponentType<{
  href: string;
  className?: string;
  children: ReactNode;
}>;

export const DefaultLink: LinkLike = ({ href, className, children }) => (
  <a href={href} className={className}>
    {children}
  </a>
);

export const linkClass =
  'font-medium text-accent underline-offset-4 transition-colors hover:text-accent-hover hover:underline focus-visible:focus-ring focus-visible:outline-none rounded-sm';

/** Props que comparten todos los formularios de autenticacion. */
export interface AuthFormBaseProps {
  /** Error que viene de fuera (por ejemplo, `?error=` en la URL). */
  error?: string | null;
  /** Componente de enlace del router del consumidor. */
  linkComponent?: LinkLike;
  className?: string;
}

/**
 * Estado de envio compartido: bloquea el boton, captura el error del
 * `onSubmit` del consumidor y lo deja listo para mostrar.
 */
export function useAuthSubmit<T>(
  onSubmit: (values: T) => Promise<void> | void,
): {
  submitting: boolean;
  error: string | null;
  setError: (message: string | null) => void;
  submit: (values: T) => Promise<boolean>;
} {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async (values: T): Promise<boolean> => {
      setSubmitting(true);
      setError(null);
      try {
        await onSubmit(values);
        return true;
      } catch (caught) {
        setError(
          caught instanceof Error
            ? caught.message
            : 'No pudimos completar la operacion. Intentalo de nuevo.',
        );
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [onSubmit],
  );

  return { submitting, error, setError, submit };
}

/** Iconos de campo, en un solo sitio para que compartan grosor y tamano. */
export const MailIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-[1.125rem]"
    aria-hidden
  >
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m3.5 7.5 7.3 5a2 2 0 0 0 2.4 0l7.3-5" />
  </svg>
);

export const LockIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-[1.125rem]"
    aria-hidden
  >
    <rect x="4" y="10" width="16" height="10" rx="3" />
    <path d="M8 10V7.5a4 4 0 1 1 8 0V10" />
  </svg>
);

export const UserIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-[1.125rem]"
    aria-hidden
  >
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
  </svg>
);
