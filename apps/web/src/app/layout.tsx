import type { Metadata, Viewport } from 'next';
import { AuthProvider } from '@/lib/auth-context';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'FrameworkLab',
    template: '%s · FrameworkLab',
  },
  description:
    'Componentes reutilizables de identidad: base de datos, API y sistema de diseno.',
};

export const viewport: Viewport = {
  // `viewport-fit=cover` deja que el fondo llegue hasta el notch en iOS.
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f3ec' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1613' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
