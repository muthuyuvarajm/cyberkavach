import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { createCyberkavachApp } from './src/serverApp.ts';

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = createCyberkavachApp();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(import.meta.dirname, 'dist');
    const assetsPath = path.join(distPath, 'assets');
    app.use(
      '/assets',
      express.static(assetsPath, {
        maxAge: '1h',
        etag: true,
        setHeaders(res, filePath) {
          if (/-[A-Za-z0-9_-]{8,}\.[A-Za-z0-9]+$/.test(path.basename(filePath)) && !filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.use(
      express.static(distPath, {
        maxAge: '1h',
        etag: true,
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CyberKavach server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CyberKavach server:', err);
  process.exit(1);
});
