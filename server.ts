import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createCyberkavachApp } from './src/serverApp.ts';
import { selectContentEncoding } from './src/utils/httpCompression.ts';

const PORT = Number(process.env.PORT) || 3000;

const STATIC_MIME_TYPES: Record<string, string> = {
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
};

const HASHED_ASSET_PATTERN = /-[A-Za-z0-9_-]{8,}\.[A-Za-z0-9]+$/;

function isHashedStaticAsset(filePath: string): boolean {
  const base = path.basename(filePath);
  return HASHED_ASSET_PATTERN.test(base) && !base.endsWith('.html');
}

const compressedAssetCache = new Map<string, { br: Buffer; gz: Buffer; etag: string }>();

function createCompressedStaticMiddleware(assetsDir: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }
    if (req.headers.range) {
      next();
      return;
    }
    let decodedPath: string;
    try {
      decodedPath = decodeURIComponent(req.path);
    } catch {
      next();
      return;
    }
    if (decodedPath.includes('\0')) {
      next();
      return;
    }
    const ext = path.extname(decodedPath).toLowerCase();
    const contentType = STATIC_MIME_TYPES[ext];
    if (!contentType) {
      next();
      return;
    }

    const encoding = selectContentEncoding(req.headers['accept-encoding']);
    if (!encoding) {
      next();
      return;
    }

    const safeRel = path.normalize(decodedPath).replace(/^(\.\.(\/|\\|$))+/, '');
    const fullPath = path.resolve(assetsDir, `.${safeRel}`);
    if (!fullPath.startsWith(assetsDir + path.sep)) {
      next();
      return;
    }

    let entry = compressedAssetCache.get(fullPath);
    if (!entry) {
      if (!fs.existsSync(fullPath)) {
        next();
        return;
      }
      try {
        const stat = fs.statSync(fullPath);
        if (!stat.isFile() || stat.size < 1024 || stat.size > 2 * 1024 * 1024) {
          next();
          return;
        }
        const raw = fs.readFileSync(fullPath);
        const br = zlib.brotliCompressSync(raw, {
          params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
        });
        const gz = zlib.gzipSync(raw, { level: 6 });
        const etag = `W/"${crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16)}"`;
        if (compressedAssetCache.size >= 120) {
          const oldestKey = compressedAssetCache.keys().next().value;
          if (oldestKey !== undefined) {
            compressedAssetCache.delete(oldestKey);
          }
        }
        entry = { br, gz, etag };
        compressedAssetCache.set(fullPath, entry);
      } catch {
        next();
        return;
      }
    }

    res.setHeader(
      'Cache-Control',
      isHashedStaticAsset(fullPath)
        ? 'public, max-age=31536000, immutable'
        : fullPath.endsWith('.html')
          ? 'no-cache'
          : 'public, max-age=3600'
    );
    res.setHeader('ETag', entry.etag);
    res.vary('Accept-Encoding');

    const ifNoneMatch = req.headers['if-none-match'];
    if (typeof ifNoneMatch === 'string' && ifNoneMatch.split(',').some((t) => t.trim() === entry.etag)) {
      res.status(304).end();
      return;
    }

    const payload = encoding === 'br' ? entry.br : entry.gz;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Encoding', encoding);
    res.setHeader('Content-Length', String(payload.length));
    if (req.method === 'HEAD') {
      res.status(200).end();
      return;
    }
    res.status(200).end(payload);
  };
}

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
    app.use('/assets', createCompressedStaticMiddleware(assetsPath));
    app.use(
      '/assets',
      express.static(assetsPath, {
        maxAge: '1h',
        etag: true,
        setHeaders(res, filePath) {
          if (isHashedStaticAsset(filePath)) {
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
