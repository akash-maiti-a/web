import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Served by GitHub Pages as a project site at https://akash-maiti-a.github.io/web/
export default defineConfig({
  site: 'https://akash-maiti-a.github.io',
  base: '/web/',
  integrations: [react()],
  devToolbar: { enabled: false },
  server: { port: 4321, host: true },
  vite: {
    plugins: [tailwindcss()],
    build: { chunkSizeWarningLimit: 900 },
  },
});
