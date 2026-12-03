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
  UserIcon,
  linkClass,
  useAuthSubmit,
  type AuthFormBaseProps,
} from './shared';

export interface RegisterValues {
  name: string;
  email: string;
  password: string;
}

export interface RegisterFormProps extends AuthFormBaseProps {
  onSubmit: (values: RegisterValues) => Promise<void> | void;
  onGoogle?: () => void;
  googleEnabled?: boolean;
  loginHref?: string;
  /** Si se pasa, aparece la casilla de aceptacion y se exige marcarla. */
  termsHref?: string;
}

/** Espejo de la regla del servidor: 8+ caracteres, una letra y un numero. */
const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export function RegisterForm({
  onSubmit,
  onGoogle,
  googleEnabled = true,
  loginHref = '/login',
  termsHref,
  error: externalError,
  linkComponent: Link = DefaultLink,
  className,
}: RegisterFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    password?: string;
    terms?: string;
  }>({});

  const { submitting, error, submit } = useAuthSubmit(onSubmit);
  const shown = error ?? externalError;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    // Validacion local solo para lo que el usuario puede corregir al vuelo.
    // El servidor vuelve a validar todo: esto es comodidad, no seguridad.
    const next: typeof fieldErrors = {};
    if (!PASSWORD_RULE.test(password)) {
      next.password = 'Usa al menos 8 caracteres, con una letra y un numero.';
    }
    if (termsHref && !accepted) {
      next.terms = 'Necesitamos que aceptes los terminos para continuar.';
    }

    setFieldErrors(next);
    if (Object.keys(next).length > 0) return;

    void submit({ name: name.trim(), email: email.trim(), password });
  };

  return (
    <div className={cn('flex flex-col gap-5', className)}>
      {shown && <Alert tone="danger">{shown}</Alert>}

      {googleEnabled && onGoogle && (
        <>
          <GoogleButton onClick={onGoogle} disabled={submitting}>
            Registrarse con Google
          </GoogleButton>
          <Divider>o con tu correo</Divider>
        </>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Nombre"
          name="name"
          autoComplete="name"
          placeholder="Como quieres que te llamemos"
          leadingIcon={<UserIcon />}
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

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
        />

        {termsHref && (
          <Checkbox
            name="terms"
            checked={accepted}
            onChange={(event) => {
              setAccepted(event.target.checked);
              if (fieldErrors.terms) {
                setFieldErrors((current) => ({ ...current, terms: undefined }));
              }
            }}
            error={fieldErrors.terms}
            label={
              <>
                Acepto los{' '}
                <Link href={termsHref} className={linkClass}>
                  terminos y la politica de privacidad
                </Link>
              </>
            }
          />
        )}

        <Button type="submit" size="lg" loading={submitting} className="mt-1">
          Crear cuenta
        </Button>
      </form>

      <p className="text-center text-sm text-fg-muted">
        Ya tienes cuenta?{' '}
        <Link href={loginHref} className={linkClass}>
          Iniciar sesion
        </Link>
      </p>
    </div>
  );
}
