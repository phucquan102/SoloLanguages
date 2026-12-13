import type { IncomingMessage } from 'node:http';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { speechAssets } from './speech-assets.ts';
import { outlineAssets } from './outline-assets.ts';
import { compressedAssets } from './compressed-assets.ts';

const publicPages = new Map([['/', '/landing.html'], ['/terms', '/terms.html'], ['/privacy', '/privacy.html']]);
function publicPageRoutes(): Plugin {
  const rewrite = (request: IncomingMessage, _response: unknown, next: () => void) => {
    if (request.url) {
      const query = request.url.indexOf('?');
      const path = query < 0 ? request.url : request.url.slice(0, query);
      const page = publicPages.get(path.replace(/(?<=.)\/$/u, ''));
      if (page) request.url = page + (query < 0 ? '' : request.url.slice(query));
    }
    next();
  };
  return {
    name: 'solo-public-pages',
    configureServer(server) { server.middlewares.use(rewrite); },
    configurePreviewServer(server) { server.middlewares.use(rewrite); },
  };
}

export default defineConfig({
  envDir: '../..',
  plugins: [publicPageRoutes(), react(), speechAssets(), outlineAssets(), compressedAssets()],
  build: { rolldownOptions: { input: ['index.html', 'landing.html', 'terms.html', 'privacy.html']
    .map((name) => fileURLToPath(new URL(name, import.meta.url))) } },
  server: { host: '127.0.0.1', proxy: { '/api': { target: 'http://127.0.0.1:8787', changeOrigin: false, rewrite: (path) => path.replace(/^\/api/u, '') } } },
});
