import { redirect } from 'next/navigation';

export default function HomePage() {
  // La demo entra directamente al flujo de identidad.
  redirect('/login');
}
