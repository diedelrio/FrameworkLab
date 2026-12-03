'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthLayout, RegisterForm } from '@frameworklab/ui';
import { Brand } from '@/components/Brand';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading, googleEnabled, setUser } = useAuth();

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard');
  }, [loading, user, router]);

  return (
    <AuthLayout
      brand={<Brand />}
      title="Crea tu cuenta"
      subtitle="Un minuto y estas dentro."
    >
      <RegisterForm
        linkComponent={Link}
        googleEnabled={googleEnabled}
        onGoogle={() => {
          window.location.href = api.googleUrl();
        }}
        onSubmit={async ({ name, email, password }) => {
          const { user: created } = await api.register({
            name: name || undefined,
            email,
            password,
          });
          setUser(created);
          router.replace('/dashboard');
        }}
      />
    </AuthLayout>
  );
}
