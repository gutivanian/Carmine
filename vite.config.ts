import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Carmine is a fully static app: `npm run build` writes dist/, which any static host can serve.
export default defineConfig({
  plugins: [svelte()],
  server: { port: 5224 },
  preview: { port: 3005 },
  build: { outDir: 'dist', emptyOutDir: true },
});
