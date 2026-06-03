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
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/widget/bootstrap.tsx'),
      name: 'WuJingSDK',
      formats: ['iife'],
      fileName: () => 'sdk.js',
    },
    outDir: 'dist',
    cssCodeSplit: false,
  },
  server: {
    port: 5200,
  },
});
