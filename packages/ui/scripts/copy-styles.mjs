import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const from = resolve(here, '../src/styles/theme.css');
const to = resolve(here, '../dist/styles.css');

await mkdir(dirname(to), { recursive: true });
await copyFile(from, to);
console.log('styles.css copiado a dist/');
