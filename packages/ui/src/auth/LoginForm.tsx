import { useState, type FormEvent } from 'react';
import { cn } from '../lib/cn';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { Divider } from '../components/Divider';
import { GoogleButton } from '../components/GoogleButton';
import { Input } from '../components/Input';
import { PasswordInput } from '../components/PasswordInput';
import {
  DefaultLink,
  LockIcon,
  MailIcon,
  linkClass,
  useAuthSubmit,
  type AuthFormBaseProps,
} from './shared';

export interface LoginValues {
  email: string;
  password: string;
  remember: boolean;
}

export interface LoginFormProps extends AuthFormBaseProps {
  onSubmit: (values: LoginValues) => Promise<void> | void;
  /** Se llama al pulsar "Continuar con Google". */
  onGoogle?: () => void;
  /** Oculta el bloque social cuando el servidor no tiene credenciales. */
  googleEnabled?: boolean;
  forgotHref?: string;
  registerHref?: string;
  /** Prerellena el correo, util al volver de un registro. */
  defaultEmail?: string;
}

export function LoginForm({
  onSubmit,
  onGoogle,
  googleEnabled = true,
  forgotHref = '/forgot-password',
  registerHref = '/register',
  defaultEmail = '',
  error: externalError,
  linkComponent: Link = DefaultLink,
  className,
}: LoginFormProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);

  const { submitting, error, submit } = useAuthSubmit(onSubmit);
  const shown = error ?? externalError;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit({ email: email.trim(), password, remember });
  };

  return (
    <div className={cn('flex flex-col gap-5', className)}>
      {shown && <Alert tone="danger">{shown}</Alert>}

      {googleEnabled && onGoogle && (
        <>
          <GoogleButton onClick={onGoogle} disabled={submitting} />
          <Divider>o con tu correo</Divider>
        </>
      )}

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
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <PasswordInput
          label="Contrasena"
          name="password"
          autoComplete="current-password"
          placeholder="Tu contrasena"
          leadingIcon={<LockIcon />}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          action={
            <Link href={forgotHref} className={cn(linkClass, 'text-sm')}>
              Olvide mi contrasena
            </Link>
          }
        />

        <Checkbox
          label="Mantener la sesion iniciada"
          name="remember"
          checked={remember}
          onChange={(event) => setRemember(event.target.checked)}
        />

        <Button type="submit" size="lg" loading={submitting} className="mt-1">
          Iniciar sesion
        </Button>
      </form>

      <p className="text-center text-sm text-fg-muted">
        No tienes cuenta?{' '}
        <Link href={registerHref} className={linkClass}>
          Crear una
        </Link>
      </p>
    </div>
  );
}
