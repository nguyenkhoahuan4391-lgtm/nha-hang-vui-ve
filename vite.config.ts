import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  cacheDir: '.vite-cache',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('/node_modules/')) {
            return 'vendor';
          }
          if (
            (normalized.includes('/src/data/recipes/') && !normalized.endsWith('/index.ts')) ||
            normalized.includes('/src/data/shopThemes') ||
            normalized.includes('/src/data/shopItemsTiered')
          ) {
            return 'catalogdata';
          }
          if (normalized.includes('/src/data/') || normalized.includes('/src/engine/')) {
            return 'gamecore';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
});
