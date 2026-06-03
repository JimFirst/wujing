import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@wujing/common': path.resolve(__dirname, '../../packages/common/src'),
    },
  },
  server: {
    port: 5100,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
