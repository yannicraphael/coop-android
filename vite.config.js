import { defineConfig } from 'vite';

export default defineConfig({
  // Relative Pfade, damit die App auch aus der APK (file/https://localhost) lädt
  base: './',
  build: { outDir: 'dist', target: 'es2020' }
});
