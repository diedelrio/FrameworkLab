import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../lib/cn';

export interface FieldProps {
  label: string;
  /** Id del control que describe. */
  htmlFor: string;
  hint?: ReactNode;
  error?: ReactNode;
  /** Enlace o accion a la derecha de la etiqueta ("Olvide mi contrasena"). */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Envoltorio de un control de formulario: etiqueta, ayuda y error.
 * Se expone suelto para poder envolver selects o controles a medida.
 */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  action,
  children,
  className,
}: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="text-sm font-medium text-fg-muted"
        >
          {label}
        </label>
        {action}
      </div>

      {children}

      {error ? (
        <p
          id={`${htmlFor}-error`}
          role="alert"
          className="animate-fl-fade text-sm text-danger"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-sm text-fg-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: ReactNode;
  error?: ReactNode;
  action?: ReactNode;
  /** Icono decorativo a la izquierda del campo. */
  leadingIcon?: ReactNode;
  /** Contenido interactivo a la derecha (por ejemplo, mostrar contrasena). */
  trailing?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    action,
    leadingIcon,
    trailing,
    className,
    containerClassName,
    id,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const control = (
    <div className="relative">
      {leadingIcon && (
        <span
          aria-hidden
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-subtle"
        >
          {leadingIcon}
        </span>
      )}

      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
        }
        className={cn(
          // 16px de fuente en movil evita el zoom automatico de iOS al enfocar.
          'w-full rounded-field bg-field text-base text-fg sm:text-sm',
          'h-12 px-3.5 sm:h-11',
          'border border-line backdrop-blur-sm',
          'placeholder:text-fg-subtle',
          'transition-[background-color,border-color,box-shadow] duration-200',
          'hover:border-line-strong',
          'focus:border-accent focus:bg-field-focus focus:outline-none',
          'focus-visible:focus-ring',
          'disabled:cursor-not-allowed disabled:opacity-55',
          leadingIcon && 'pl-10',
          trailing && 'pr-12',
          error && 'border-danger focus:border-danger',
          className,
        )}
        {...props}
      />

      {trailing && (
        <span className="absolute right-1.5 top-1/2 -translate-y-1/2">
          {trailing}
        </span>
      )}
    </div>
  );

  if (!label) {
    return <div className={containerClassName}>{control}</div>;
  }

  return (
    <Field
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      action={action}
      className={containerClassName}
    >
      {control}
    </Field>
  );
});
