import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/apex-proposta/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        produto: resolve(import.meta.dirname, 'produto.html'),
      },
    },
  },
  test: { include: ['tests/**/*.test.js'], passWithNoTests: true },
});
