import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // El paquete de UI se publica en TS/JSX moderno: Next lo compila con la app,
  // asi los cambios en packages/ui se ven al instante en desarrollo.
  transpilePackages: ['@frameworklab/ui'],
};

export default config;
