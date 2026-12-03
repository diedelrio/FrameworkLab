import { forwardRef, useId, useState } from 'react';
import { cn } from '../lib/cn';
import { Input, type InputProps } from './Input';
import { PasswordStrength } from './PasswordStrength';

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'trailing'> {
  /** Dibuja el medidor de fortaleza bajo el campo. */
  showStrength?: boolean;
  /** Valor controlado: necesario para que el medidor reaccione. */
  value?: string;
}

const EyeIcon = ({ open }: { open: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-5"
    aria-hidden
  >
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
    {!open && <path d="M4 20 20 4" />}
  </svg>
);

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput({ showStrength = false, value, id, ...props }, ref) {
    const [visible, setVisible] = useState(false);
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-2">
        <Input
          ref={ref}
          id={inputId}
          type={visible ? 'text' : 'password'}
          value={value}
          trailing={
            <button
              type="button"
              onClick={() => setVisible((current) => !current)}
              // El label cambia con el estado para que un lector de pantalla
              // anuncie la accion, no el estado actual.
              aria-label={visible ? 'Ocultar contrasena' : 'Mostrar contrasena'}
              aria-pressed={visible}
              className={cn(
                'grid size-9 place-items-center rounded-[0.625rem]',
                'text-fg-subtle transition-colors',
                'hover:bg-accent-tint hover:text-fg',
                'focus-visible:focus-ring focus-visible:outline-none',
              )}
            >
              <EyeIcon open={visible} />
            </button>
          }
          {...props}
        />

        {showStrength && <PasswordStrength value={value ?? ''} />}
      </div>
    );
  },
);
