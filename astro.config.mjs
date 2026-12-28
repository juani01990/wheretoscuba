import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://wheretoscuba.com',
  output: 'static',
  vite: {
    optimizeDeps: {
      exclude: ['maplibre-gl'],
    },
  },
});
