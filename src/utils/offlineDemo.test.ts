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

test('portable offline demo auto-routes file:///demo.txt to 92 Dangerous and omits raw VPA PII in signals', () => {
  const html = buildPortableOfflineDemoHtml();
  const match = html.match(/<script>([\s\S]*?)<\/script>/i);
  assert.ok(match && match[1]);

  const makeEl = () => {
    const handlers: Record<string, Array<() => void>> = {};
    const children: Array<{ textContent?: string; className?: string; children?: unknown[] }> = [];
    const el: Record<string, unknown> = {
      value: '',
      checked: true,
      textContent: '',
      innerHTML: '',
      style: {},
      className: '',
      disabled: false,
      classList: { add: () => {}, remove: () => {} },
      setAttribute: () => {},
      replaceChildren: () => {
        children.length = 0;
      },
      append: (...nodes: Array<{ textContent?: string; className?: string; children?: unknown[] }>) => {
        children.push(...nodes);
      },
      addEventListener: (ev: string, fn: () => void) => {
        (handlers[ev] ??= []).push(fn);
      },
      click: () => {
        (handlers.click ?? []).forEach((fn) => fn());
      },
      _children: children,
    };
    return el;
  };

  const els = new Map<string, ReturnType<typeof makeEl>>();
  const getEl = (id: string) => {
    if (!els.has(id)) els.set(id, makeEl());
    return els.get(id)!;
  };
  getEl('lang').value = 'en';

  const runner = new Function(
    'document',
    'window',
    match[1]
  );
  runner(
    {
      getElementById: getEl,
      querySelectorAll: () => [],
      createElement: () => makeEl(),
      body: { appendChild: () => {}, removeChild: () => {} },
    },
    { setTimeout }
  );

  (getEl('msg') as { value: string }).value = 'file:///demo.txt';
  (getEl('scan') as { click: () => void }).click();
  assert.equal(getEl('scoreNum').textContent, '92/100');
  assert.equal(getEl('result').textContent, 'Dangerous (URL)');

  (getEl('msg') as { value: string }).value = 'upi://pay?pa=alice.private@okaxis&pn=Alice&am=100&cu=INR';
  (getEl('scan') as { click: () => void }).click();
  const renderedReasons = JSON.stringify(getEl('reasons')._children);
  assert.equal(renderedReasons.includes('alice.private@okaxis'), false);
});
