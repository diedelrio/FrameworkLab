'use client';

import Link from 'next/link';
import { AuthLayout, ForgotPasswordForm } from '@frameworklab/ui';
import { Brand } from '@/components/Brand';
import { api } from '@/lib/api';

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      brand={<Brand />}
      title="Recuperar acceso"
      subtitle="Escribe tu correo y te mandamos un enlace para elegir una contrasena nueva."
    >
      <ForgotPasswordForm
        linkComponent={Link}
        onSubmit={async ({ email }) => {
          await api.forgotPassword({ email });
        }}
      />
    </AuthLayout>
  );
}
