'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthLayout, LoginForm } from '@frameworklab/ui';
import { Brand } from '@/components/Brand';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

/** Traduce los codigos con los que la API redirige tras fallar el OAuth. */
const OAUTH_ERRORS: Record<string, string> = {
  google_cancelado: 'Cancelaste el acceso con Google.',
  google_estado_invalido:
    'La respuesta de Google no coincide con la peticion. Intentalo de nuevo.',
  google_fallo: 'No pudimos completar el acceso con Google. Intentalo de nuevo.',
};

function LoginContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, loading, googleEnabled, setUser } = useAuth();

  const oauthError = params.get('error');

  // Quien ya tiene sesion no deberia ver el formulario.
  useEffect(() => {
    if (!loading && user) router.replace('/dashboard');
  }, [loading, user, router]);

  return (
    <AuthLayout
      brand={<Brand />}
      title="Bienvenido de vuelta"
      subtitle="Entra para continuar donde lo dejaste."
    >
      <LoginForm
        linkComponent={Link}
        googleEnabled={googleEnabled}
        error={oauthError ? (OAUTH_ERRORS[oauthError] ?? null) : null}
        onGoogle={() => {
          // Navegacion completa: el callback de la API fija las cookies.
          window.location.href = api.googleUrl();
        }}
        onSubmit={async ({ email, password }) => {
          const { user: signedIn } = await api.login({ email, password });
          setUser(signedIn);
          router.replace('/dashboard');
        }}
      />
    </AuthLayout>
  );
}

export default function LoginPage() {
  // `useSearchParams` obliga a un limite de Suspense en el App Router.
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
