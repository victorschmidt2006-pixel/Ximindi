import { defineConfig } from 'vite';

// base './' faz o build funcionar em qualquer subpasta (ex.: GitHub Pages /Ximindi/).
export default defineConfig({
  base: './',
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
});
