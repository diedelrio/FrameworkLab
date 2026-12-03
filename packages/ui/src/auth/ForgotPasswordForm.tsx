import { useState, type FormEvent } from 'react';
import { cn } from '../lib/cn';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import {
  DefaultLink,
  MailIcon,
  linkClass,
  useAuthSubmit,
  type AuthFormBaseProps,
} from './shared';

export interface ForgotPasswordValues {
  email: string;
}

export interface ForgotPasswordFormProps extends AuthFormBaseProps {
  onSubmit: (values: ForgotPasswordValues) => Promise<void> | void;
  loginHref?: string;
}

export function ForgotPasswordForm({
  onSubmit,
  loginHref = '/login',
  error: externalError,
  linkComponent: Link = DefaultLink,
  className,
}: ForgotPasswordFormProps) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const { submitting, error, submit } = useAuthSubmit(onSubmit);
  const shown = error ?? externalError;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const ok = await submit({ email: email.trim() });
    if (ok) setSent(true);
  };

  // El mensaje es identico exista o no la cuenta: decir "ese correo no esta
  // registrado" convertiria el formulario en un buscador de usuarios.
  if (sent) {
    return (
      <div className={cn('flex flex-col gap-5', className)}>
        <Alert tone="success" title="Revisa tu correo">
          Si existe una cuenta asociada a <strong>{email}</strong>, te enviamos un
          enlace para elegir una contrasena nueva. Caduca en una hora.
        </Alert>

        <p className="text-center text-sm text-fg-muted">
          No te llego?{' '}
          <button
            type="button"
            onClick={() => setSent(false)}
            className={cn(linkClass, 'text-sm')}
          >
            Probar con otro correo
          </button>
        </p>

        <Link href={loginHref} className={cn(linkClass, 'text-center text-sm')}>
          Volver a iniciar sesion
        </Link>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-5', className)}>
      {shown && <Alert tone="danger">{shown}</Alert>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Correo electronico"
          type="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="tu@correo.com"
          leadingIcon={<MailIcon />}
          hint="Te enviaremos un enlace para restablecerla."
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoFocus
        />

        <Button type="submit" size="lg" loading={submitting} className="mt-1">
          Enviar enlace
        </Button>
      </form>

      <p className="text-center text-sm text-fg-muted">
        Te acordaste?{' '}
        <Link href={loginHref} className={linkClass}>
          Iniciar sesion
        </Link>
      </p>
    </div>
  );
}
