import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/Edu_game/',
  build: { outDir: 'dist', sourcemap: false }
});