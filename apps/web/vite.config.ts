import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  envDir: '../..',
  plugins: [react()],
  // Speech files are tiny; never inline them as data URIs, keep them as separate cacheable assets.
  build: { assetsInlineLimit: (file) => (file.endsWith('.m4a') ? false : undefined) },
  server: { host: '127.0.0.1', proxy: { '/api': { target: 'http://127.0.0.1:8787', changeOrigin: false, rewrite: (path) => path.replace(/^\/api/u, '') } } },
});
