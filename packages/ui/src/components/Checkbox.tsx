import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  error?: ReactNode;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox({ label, error, className, id, ...props }, ref) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1">
        <label
          htmlFor={inputId}
          className="group flex cursor-pointer items-center gap-2.5 text-sm text-fg-muted"
        >
          <span className="relative grid size-5 shrink-0 place-items-center">
            {/* El input real queda invisible pero sigue siendo el que recibe
                foco y eventos: el recuadro de abajo es solo pintura. */}
            <input
              ref={ref}
              id={inputId}
              type="checkbox"
              className="peer absolute inset-0 cursor-pointer opacity-0"
              {...props}
            />
            <span
              aria-hidden
              className={cn(
                'grid size-5 place-items-center rounded-[0.4rem] border border-line bg-field',
                'transition-all duration-200',
                'group-hover:border-line-strong',
                'peer-checked:border-accent peer-checked:bg-accent',
                // El svg no es hermano del input, asi que el estado del peer
                // se propaga explicitamente al hijo.
                'peer-checked:[&>svg]:scale-100',
                'peer-focus-visible:focus-ring',
                error && 'border-danger',
                className,
              )}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-3 scale-0 text-fg-on-accent transition-transform duration-200"
              >
                <path d="m5 12.5 4.5 4.5L19 7" />
              </svg>
            </span>
          </span>

          <span className="select-none">{label}</span>
        </label>

        {error && <p className="pl-7 text-sm text-danger">{error}</p>}
      </div>
    );
  },
);
