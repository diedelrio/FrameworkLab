'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Button,
  Divider,
  GlassCard,
  Input,
  PasswordInput,
  Spinner,
} from '@frameworklab/ui';
import { Brand } from '@/components/Brand';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-bg text-fg-muted">
        <Spinner className="size-6" label="Cargando tu sesion" />
      </main>
    );
  }

  const initials = (user.name ?? user.email)
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <main className="relative min-h-[100dvh] overflow-hidden bg-bg px-4 py-6 sm:px-6 sm:py-10">
      <Halos />

      <div className="relative mx-auto flex w-full max-w-3xl flex-col gap-6">
        <header className="flex items-center justify-between gap-4">
          <Brand />
          <Button
            variant="ghost"
            size="sm"
            fullWidth={false}
            onClick={async () => {
              await logout();
              router.replace('/login');
            }}
          >
            Cerrar sesion
          </Button>
        </header>

        <GlassCard className="animate-fl-rise">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            {user.avatarUrl ? (
              // Imagen externa de Google: <img> evita configurar remotePatterns.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatarUrl}
                alt=""
                className="size-16 rounded-full border border-glass-border object-cover"
              />
            ) : (
              <span className="grid size-16 shrink-0 place-items-center rounded-full bg-accent-tint text-xl font-semibold text-accent">
                {initials}
              </span>
            )}

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-semibold tracking-tight text-fg">
                {user.name ?? 'Sin nombre'}
              </h1>
              <p className="truncate text-sm text-fg-muted">{user.email}</p>

              <div className="mt-2 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                <Tag tone={user.emailVerified ? 'success' : 'warning'}>
                  {user.emailVerified ? 'Correo verificado' : 'Correo sin verificar'}
                </Tag>
                <Tag tone="neutral">
                  {user.hasPassword ? 'Con contrasena' : 'Solo con Google'}
                </Tag>
              </div>
            </div>
          </div>

          <Divider className="my-6" />

          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <Detail label="Identificador" value={user.id} mono />
            <Detail
              label="Cuenta creada"
              value={new Date(user.createdAt).toLocaleDateString('es', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            />
          </dl>
        </GlassCard>

        <SessionsCard />
        <ComponentsCard />
      </div>
    </main>
  );
}

/** Deja cerrar la sesion en todos los dispositivos a la vez. */
function SessionsCard() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <GlassCard>
      <h2 className="text-base font-semibold text-fg">Sesiones</h2>
      <p className="mt-1 text-sm text-fg-muted">
        Si crees que alguien mas tiene acceso, cierra todas las sesiones abiertas.
        Tendras que volver a entrar en cada dispositivo.
      </p>

      {error && (
        <Alert tone="danger" className="mt-4" onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Button
        variant="glass"
        size="sm"
        fullWidth={false}
        loading={busy}
        className="mt-4"
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            await api.logoutAll();
            setUser(null);
            router.replace('/login');
          } catch {
            setError('No pudimos cerrar las sesiones. Intentalo de nuevo.');
          } finally {
            setBusy(false);
          }
        }}
      >
        Cerrar todas las sesiones
      </Button>
    </GlassCard>
  );
}

/** Muestra el kit de componentes para poder revisarlo de un vistazo. */
function ComponentsCard() {
  const [demo, setDemo] = useState('');

  return (
    <GlassCard>
      <h2 className="text-base font-semibold text-fg">Kit de componentes</h2>
      <p className="mt-1 text-sm text-fg-muted">
        Las piezas de <code className="text-accent">@frameworklab/ui</code> que
        reutilizaras en los siguientes proyectos.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button size="sm" fullWidth={false}>
          Principal
        </Button>
        <Button size="sm" variant="glass" fullWidth={false}>
          Vidrio
        </Button>
        <Button size="sm" variant="ghost" fullWidth={false}>
          Fantasma
        </Button>
        <Button size="sm" variant="danger" fullWidth={false}>
          Peligro
        </Button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Input label="Campo de texto" placeholder="Escribe algo" />
        <PasswordInput
          label="Contrasena"
          placeholder="Con medidor"
          showStrength
          value={demo}
          onChange={(event) => setDemo(event.target.value)}
        />
      </div>

      <div className="mt-5 grid gap-2">
        <Alert tone="success">Todo listo.</Alert>
        <Alert tone="warning">Revisa este detalle.</Alert>
        <Alert tone="danger">Algo no cuadra.</Alert>
      </div>
    </GlassCard>
  );
}

function Detail({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-fg-subtle">{label}</dt>
      <dd
        className={`mt-0.5 truncate text-fg ${mono ? 'font-mono text-xs' : ''}`}
        title={value}
      >
        {value}
      </dd>
    </div>
  );
}

function Tag({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: 'success' | 'warning' | 'neutral';
}) {
  const tones = {
    success: 'bg-success-tint text-success',
    warning: 'bg-warning-tint text-warning',
    neutral: 'bg-accent-tint text-accent',
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

function Halos() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="animate-fl-drift absolute -left-32 -top-40 size-[30rem] rounded-full blur-3xl"
        style={{ background: 'var(--fl-bg-tint-a)' }}
      />
      <div
        className="animate-fl-drift absolute -right-32 top-1/3 size-[28rem] rounded-full blur-3xl"
        style={{ background: 'var(--fl-bg-tint-b)', animationDelay: '-9s' }}
      />
    </div>
  );
}
