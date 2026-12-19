import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({ mode }) => {
  let resolvedOutDir = path.resolve(import.meta.dirname, 'dist');
  return {
    base: mode === 'pages' ? './' : '/',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into the active build output dir so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        configResolved(resolvedConfig) {
          resolvedOutDir = path.resolve(resolvedConfig.root, resolvedConfig.build.outDir);
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(resolvedOutDir, 'src/assets');
          if (fs.existsSync(resolvedOutDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      chunkSizeWarningLimit: 500,
      rolldownOptions: {
        output: {
          manualChunks(id: string) {
            if (
              id.includes('/node_modules/react/') ||
              id.includes('/node_modules/react-dom/') ||
              id.includes('/node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (
              id.includes('/node_modules/firebase/auth') ||
              id.includes('/node_modules/@firebase/auth')
            ) {
              return 'vendor-firebase-auth';
            }
            if (
              id.includes('/node_modules/firebase/firestore') ||
              id.includes('/node_modules/@firebase/firestore')
            ) {
              return 'vendor-firebase-firestore';
            }
            if (
              id.includes('/node_modules/firebase/') ||
              id.includes('/node_modules/@firebase/')
            ) {
              return 'vendor-firebase-core';
            }
            if (id.includes('/node_modules/lucide-react/')) {
              return 'vendor-lucide';
            }
            if (id.includes('/node_modules/jsqr/') || id.includes('/node_modules/qrcode/')) {
              return 'vendor-qr';
            }
            if (
              id.includes('/src/data/translations') ||
              id.includes('/src/data/en') ||
              id.includes('/src/data/ta') ||
              id.includes('/src/data/guideBundle')
            ) {
              return 'data-localization';
            }
            if (id.includes('/src/utils/offlineDemo')) {
              return 'offline-demo';
            }
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    optimizeDeps: {
      include: ['firebase/app', 'firebase/auth', 'firebase/firestore/lite'],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
