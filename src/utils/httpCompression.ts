import zlib from 'node:zlib';
import type { NextFunction, Request, Response } from 'express';

const COMPRESSIBLE_CONTENT_TYPES =
  /^(text\/|application\/(json|javascript|xml|xhtml\+xml)|image\/svg\+xml)/i;

const MIN_COMPRESS_BYTES = 1024;

/**
 * Parses an HTTP Accept-Encoding header and honors quality values (including q=0 exclusions).
 * Prefers Brotli (`br`) over `gzip` when both have equal positive quality.
 */
export function selectContentEncoding(
  acceptEncodingHeader: string | string[] | undefined
): 'br' | 'gzip' | null {
  if (!acceptEncodingHeader) return null;
  const raw = Array.isArray(acceptEncodingHeader)
    ? acceptEncodingHeader.join(',')
    : acceptEncodingHeader;
  const weights = new Map<string, number>();

  for (const part of raw.toLowerCase().split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const segments = trimmed.split(';').map((s) => s.trim());
    const coding = segments[0];
    if (coding !== 'br' && coding !== 'gzip' && coding !== '*') continue;
    let q = 1;
    for (let i = 1; i < segments.length; i++) {
      const m = /^q=(\d+(?:\.\d+)?)$/.exec(segments[i]);
      if (m) {
        const parsed = Number(m[1]);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
          q = parsed;
        }
        break;
      }
    }
    weights.set(coding, q);
  }

  const wildcardQ = weights.get('*') ?? 0;
  const brQ = weights.has('br') ? weights.get('br')! : wildcardQ;
  const gzQ = weights.has('gzip') ? weights.get('gzip')! : wildcardQ;

  if (brQ <= 0 && gzQ <= 0) return null;
  if (brQ >= gzQ && brQ > 0) return 'br';
  if (gzQ > 0) return 'gzip';
  return null;
}

/**
 * Lightweight zero-dependency compression middleware for JSON and small text responses.
 * Uses Node's built-in zlib (Brotli preferred, gzip fallback) only when the payload
 * exceeds 1 KB and the client advertises support via Accept-Encoding.
 */
export function createResponseCompressionMiddleware() {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.method === 'HEAD' || req.method === 'OPTIONS') {
      next();
      return;
    }
    const encoding = selectContentEncoding(req.headers['accept-encoding']);
    if (!encoding) {
      next();
      return;
    }

    const originalJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      if (
        res.headersSent ||
        res.statusCode === 204 ||
        res.statusCode === 304 ||
        res.getHeader('Content-Encoding')
      ) {
        return originalJson(body);
      }
      const cacheControl = String(res.getHeader('Cache-Control') ?? '');
      if (/no-transform/i.test(cacheControl)) {
        return originalJson(body);
      }

      const serialized = JSON.stringify(body);
      if (!serialized || Buffer.byteLength(serialized, 'utf8') < MIN_COMPRESS_BYTES) {
        return originalJson(body);
      }

      const contentType = String(res.getHeader('Content-Type') ?? 'application/json; charset=utf-8');
      if (!COMPRESSIBLE_CONTENT_TYPES.test(contentType)) {
        return originalJson(body);
      }

      const rawBuffer = Buffer.from(serialized, 'utf8');
      const compressed =
        encoding === 'br'
          ? zlib.brotliCompressSync(rawBuffer, {
              params: {
                [zlib.constants.BROTLI_PARAM_QUALITY]: 4,
              },
            })
          : zlib.gzipSync(rawBuffer, { level: 6 });

      if (compressed.length >= rawBuffer.length) {
        return originalJson(body);
      }

      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Encoding', encoding);
      res.setHeader('Content-Length', String(compressed.length));
      res.vary('Accept-Encoding');
      return res.end(compressed);
    }) as Response['json'];

    next();
  };
}
