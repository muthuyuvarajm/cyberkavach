import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPortableOfflineDemoHtml,
  OFFLINE_DEMO_FILENAME,
} from './offlineDemo';

test('buildPortableOfflineDemoHtml generates a complete self-contained HTML document', () => {
  const html = buildPortableOfflineDemoHtml();
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('<title>CYBERKAVACH — Portable Offline Threat Inspector</title>'));
  assert.ok(html.includes('</html>'));
  assert.equal(OFFLINE_DEMO_FILENAME, 'CYBERKAVACH_Offline_Demo.html');
});

test('portable offline demo has zero external script or stylesheet dependencies', () => {
  const html = buildPortableOfflineDemoHtml();
  assert.equal(/<script[^>]+src=/i.test(html), false);
  assert.equal(/<link[^>]+rel=["']stylesheet["']/i.test(html), false);
});

test('portable offline demo embedded script compiles with valid JavaScript syntax', () => {
  const html = buildPortableOfflineDemoHtml();
  const match = html.match(/<script>([\s\S]*?)<\/script>/i);
  assert.ok(match && match[1], 'Embedded script block must exist');
  // Validate JS syntax without executing DOM code
  assert.doesNotThrow(() => {
    new Function(match[1]);
  });
});
