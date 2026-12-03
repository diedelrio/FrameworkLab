'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Alert, AuthLayout, Button, ResetPasswordForm } from '@frameworklab/ui';
import { Brand } from '@/components/Brand';
import { api } from '@/lib/api';

function ResetPasswordContent() {
  const router = useRouter();
  const token = useSearchParams().get('token');
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <AuthLayout
        brand={<Brand />}
        title="Contrasena actualizada"
        subtitle="Ya puedes entrar con tus datos nuevos."
      >
        <div className="flex flex-col gap-5">
          <Alert tone="success">
            Cerramos todas las sesiones que estuvieran abiertas en otros
            dispositivos.
          </Alert>
          <Button size="lg" onClick={() => router.replace('/login')}>
            Ir a iniciar sesion
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      brand={<Brand />}
      title="Elige una contrasena"
      subtitle="Que sea distinta de la anterior y facil de recordar para ti."
    >
      <ResetPasswordForm
        linkComponent={Link}
        hasToken={Boolean(token)}
        onSubmit={async ({ password }) => {
          await api.resetPassword({ token: token as string, password });
          setDone(true);
        }}
      />
    </AuthLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}
