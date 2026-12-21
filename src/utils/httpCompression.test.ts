import assert from 'node:assert/strict';
import test from 'node:test';
import zlib from 'node:zlib';
import type { NextFunction, Request, Response } from 'express';
import { createResponseCompressionMiddleware, selectContentEncoding } from './httpCompression.ts';

function invokeMiddleware(
  acceptEncoding: string | undefined,
  body: unknown,
  headers: Record<string, string> = {},
  statusCode = 200
) {
  const responseHeaders = new Map<string, string>();
  let endedWith: Buffer | null = null;
  let originalJsonCalledWith: unknown = null;
  const varied: string[] = [];

  const req = {
    method: 'POST',
    headers: acceptEncoding ? { 'accept-encoding': acceptEncoding } : {},
  } as unknown as Request;

  const res = {
    headersSent: false,
    statusCode,
    getHeader: (name: string) => responseHeaders.get(name.toLowerCase()) ?? headers[name.toLowerCase()],
    setHeader: (name: string, value: string) => {
      responseHeaders.set(name.toLowerCase(), value);
    },
    vary: (field: string) => {
      varied.push(field);
    },
    end: (chunk: Buffer) => {
      endedWith = chunk;
      return res;
    },
    json: (payload: unknown) => {
      originalJsonCalledWith = payload;
      return res;
    },
  } as unknown as Response;

  const middleware = createResponseCompressionMiddleware();
  let nextCalled = false;
  const next: NextFunction = () => {
    nextCalled = true;
  };

  middleware(req, res, next);
  res.json(body);

  return {
    nextCalled,
    responseHeaders,
    endedWith: endedWith as Buffer | null,
    originalJsonCalledWith,
    varied,
  };
}

test('createResponseCompressionMiddleware compresses large JSON with Brotli', () => {
  const largePayload = {
    items: Array.from({ length: 80 }, (_, idx) => ({
      id: idx,
      text: 'CyberKavach scam analysis explanation string repeated for compression testing.',
    })),
  };

  const result = invokeMiddleware('gzip, deflate, br', largePayload);
  assert.equal(result.nextCalled, true);
  assert.equal(result.responseHeaders.get('content-encoding'), 'br');
  assert.equal(result.originalJsonCalledWith, null);
  assert.ok(result.endedWith);
  const decompressed = zlib.brotliDecompressSync(result.endedWith).toString('utf8');
  assert.deepEqual(JSON.parse(decompressed), largePayload);
  assert.ok(result.endedWith.length < Buffer.byteLength(JSON.stringify(largePayload), 'utf8'));
  assert.ok(result.varied.includes('Accept-Encoding'));
});

test('createResponseCompressionMiddleware falls back to gzip when Brotli is absent', () => {
  const largePayload = {
    summary: 'Suspicious phishing signal detected. '.repeat(60),
  };

  const result = invokeMiddleware('gzip, deflate', largePayload);
  assert.equal(result.responseHeaders.get('content-encoding'), 'gzip');
  assert.ok(result.endedWith);
  const decompressed = zlib.gunzipSync(result.endedWith).toString('utf8');
  assert.deepEqual(JSON.parse(decompressed), largePayload);
});

test('createResponseCompressionMiddleware skips small payloads and clients without encoding', () => {
  const smallPayload = { status: 'ok' };
  const smallResult = invokeMiddleware('br, gzip', smallPayload);
  assert.equal(smallResult.responseHeaders.get('content-encoding'), undefined);
  assert.deepEqual(smallResult.originalJsonCalledWith, smallPayload);

  const largePayload = { summary: 'Large text '.repeat(120) };
  const noEncResult = invokeMiddleware(undefined, largePayload);
  assert.equal(noEncResult.responseHeaders.get('content-encoding'), undefined);
  assert.deepEqual(noEncResult.originalJsonCalledWith, largePayload);
});

test('createResponseCompressionMiddleware respects Cache-Control: no-transform', () => {
  const largePayload = { summary: 'Large text '.repeat(120) };
  const result = invokeMiddleware('br, gzip', largePayload, {
    'cache-control': 'no-transform',
  });
  assert.equal(result.responseHeaders.get('content-encoding'), undefined);
  assert.deepEqual(result.originalJsonCalledWith, largePayload);
});

test('createResponseCompressionMiddleware skips compression for 204 and 304 responses', () => {
  const largePayload = { summary: 'Large text '.repeat(120) };
  const res204 = invokeMiddleware('br, gzip', largePayload, {}, 204);
  assert.equal(res204.responseHeaders.get('content-encoding'), undefined);
  assert.deepEqual(res204.originalJsonCalledWith, largePayload);

  const res304 = invokeMiddleware('br, gzip', largePayload, {}, 304);
  assert.equal(res304.responseHeaders.get('content-encoding'), undefined);
  assert.deepEqual(res304.originalJsonCalledWith, largePayload);
});

test('selectContentEncoding honors q=0 exclusions and quality weights', () => {
  assert.equal(selectContentEncoding('br;q=0, gzip;q=1'), 'gzip');
  assert.equal(selectContentEncoding('br;q=0.4, gzip;q=0.9'), 'gzip');
  assert.equal(selectContentEncoding('br;q=0.9, gzip;q=0.9'), 'br');
  assert.equal(selectContentEncoding('br;q=0, gzip;q=0'), null);
  assert.equal(selectContentEncoding('*;q=0.5, br;q=0'), 'gzip');
  assert.equal(selectContentEncoding(undefined), null);
});
