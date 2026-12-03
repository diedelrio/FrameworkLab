import { useState, type FormEvent } from 'react';
import { cn } from '../lib/cn';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { PasswordInput } from '../components/PasswordInput';
import {
  DefaultLink,
  LockIcon,
  linkClass,
  useAuthSubmit,
  type AuthFormBaseProps,
} from './shared';

export interface ResetPasswordValues {
  password: string;
}

export interface ResetPasswordFormProps extends AuthFormBaseProps {
  onSubmit: (values: ResetPasswordValues) => Promise<void> | void;
  /** Falso cuando la URL llega sin token: se muestra el aviso en su lugar. */
  hasToken?: boolean;
  loginHref?: string;
  forgotHref?: string;
}

const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export function ResetPasswordForm({
  onSubmit,
  hasToken = true,
  loginHref = '/login',
  forgotHref = '/forgot-password',
  error: externalError,
  linkComponent: Link = DefaultLink,
  className,
}: ResetPasswordFormProps) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    password?: string;
    confirmation?: string;
  }>({});

  const { submitting, error, submit } = useAuthSubmit(onSubmit);
  const shown = error ?? externalError;

  if (!hasToken) {
    return (
      <div className={cn('flex flex-col gap-5', className)}>
        <Alert tone="warning" title="Enlace incompleto">
          Este enlace no incluye el codigo de recuperacion. Puede que se haya
          cortado al copiarlo desde el correo.
        </Alert>
        <Link href={forgotHref} className={cn(linkClass, 'text-center text-sm')}>
          Solicitar un enlace nuevo
        </Link>
      </div>
    );
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const next: typeof fieldErrors = {};
    if (!PASSWORD_RULE.test(password)) {
      next.password = 'Usa al menos 8 caracteres, con una letra y un numero.';
    }
    if (password !== confirmation) {
      next.confirmation = 'Las contrasenas no coinciden.';
    }

    setFieldErrors(next);
    if (Object.keys(next).length > 0) return;

    void submit({ password });
  };

  return (
    <div className={cn('flex flex-col gap-5', className)}>
      {shown && (
        <Alert tone="danger">
          {shown}{' '}
          <Link href={forgotHref} className={linkClass}>
            Solicitar otro enlace
          </Link>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <PasswordInput
          label="Nueva contrasena"
          name="password"
          autoComplete="new-password"
          placeholder="Minimo 8 caracteres"
          leadingIcon={<LockIcon />}
          showStrength
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (fieldErrors.password) {
              setFieldErrors((current) => ({ ...current, password: undefined }));
            }
          }}
          error={fieldErrors.password}
          required
          autoFocus
        />

        <PasswordInput
          label="Repite la contrasena"
          name="confirmation"
          autoComplete="new-password"
          placeholder="La misma otra vez"
          leadingIcon={<LockIcon />}
          value={confirmation}
          onChange={(event) => {
            setConfirmation(event.target.value);
            if (fieldErrors.confirmation) {
              setFieldErrors((current) => ({
                ...current,
                confirmation: undefined,
              }));
            }
          }}
          error={fieldErrors.confirmation}
          required
        />

        <Button type="submit" size="lg" loading={submitting} className="mt-1">
          Guardar contrasena
        </Button>
      </form>

      <p className="text-center text-sm text-fg-muted">
        Al guardarla se cerraran todas tus sesiones abiertas.
      </p>

      <Link href={loginHref} className={cn(linkClass, 'text-center text-sm')}>
        Volver a iniciar sesion
      </Link>
    </div>
  );
}
