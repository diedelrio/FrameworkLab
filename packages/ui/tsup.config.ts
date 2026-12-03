import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ['react', 'react-dom'],
  // El CSS de tokens se copia tal cual: lo compila Tailwind del consumidor.
  loader: { '.css': 'copy' },
  esbuildOptions(options) {
    options.banner = { js: '"use client";' };
  },
  onSuccess: 'node ./scripts/copy-styles.mjs',
});
