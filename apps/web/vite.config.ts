import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { speechAssets } from './speech-assets.ts';

export default defineConfig({
  envDir: '../..',
  plugins: [react(), speechAssets()],
  server: { host: '127.0.0.1', proxy: { '/api': { target: 'http://127.0.0.1:8787', changeOrigin: false, rewrite: (path) => path.replace(/^\/api/u, '') } } },
});
