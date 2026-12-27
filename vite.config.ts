import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import { version } from './package.json';

export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icon-192.svg', 'icon-512.svg'],
      manifest: {
        name: 'The Birss App',
        short_name: 'BirssApp',
        description: 'SHG Tensor Calculator and Induced Response Simulator',
        theme_color: '#141414',
        background_color: '#E4E3E0',
        display: 'standalone',
        icons: [
          {
            src: 'icon-192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
          },
          {
            src: 'icon-512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        // The default without woff2 leaves out the fonts of KaTeX. Browsers take woff2, not woff or ttf.
        globPatterns: ['**/*.{js,wasm,css,html,woff2}'],
        // The WebAssembly module of symcrys has 3.5 MB; the default limit of 2 MiB fails the build.
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  // Node 25 and newer have a localStorage of their own, undefined without a file, which hides that of jsdom.
  test: { execArgv: ['--no-experimental-webstorage'] },
  // symcrys finds its WebAssembly module next to its own files, so the dev server must not bundle it.
  optimizeDeps: { exclude: ['symcrys'] },
  build: {
    // symcrys initialises itself with a top-level await.
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-katex': ['katex', 'react-katex'],
          'vendor-motion': ['motion'],
          'vendor-recharts': ['recharts'],
          'vendor-symcrys': ['symcrys'],
        },
      },
    },
  },
});
