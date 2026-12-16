import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const SPA_ROUTES = [
  'work',
  'about',
  'playground',
  'b-roll',
  'creative-direction/product-hunt',
  'creative-direction/bring-whimsy-and-visitors-to-a-very-B2B-booth',
  'email-marketing/comic-strip-in-a-drip',
  'admin',
  'admin/login',
];

function githubPagesFallbackPlugin(): Plugin {
  return {
    name: 'github-pages-spa-fallback',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexHtml = path.join(distDir, 'index.html');
      const notFoundHtml = path.join(distDir, '404.html');
      const nojekyll = path.join(distDir, '.nojekyll');
      if (fs.existsSync(indexHtml)) {
        fs.copyFileSync(indexHtml, notFoundHtml);
        for (const route of SPA_ROUTES) {
          const routeDir = path.join(distDir, route);
          fs.mkdirSync(routeDir, { recursive: true });
          fs.copyFileSync(indexHtml, path.join(routeDir, 'index.html'));
        }
      }
      if (fs.existsSync(distDir)) {
        fs.writeFileSync(nojekyll, '');
      }
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), githubPagesFallbackPlugin()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
    },
  },
});
