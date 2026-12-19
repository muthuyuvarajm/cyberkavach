import assert from 'node:assert/strict';
import test from 'node:test';
import { createBoundedTtlCache, createInFlightDeduper } from './translationCache.ts';

test('createBoundedTtlCache enforces LRU eviction and TTL expiration', () => {
  let clock = 1000;
  const cache = createBoundedTtlCache<string>({
    maxEntries: 2,
    ttlMs: 500,
    now: () => clock,
  });

  cache.set('a', 'alpha');
  cache.set('b', 'beta');
  assert.equal(cache.get('a'), 'alpha'); // refreshes 'a' as most recently used
  cache.set('c', 'gamma'); // should evict 'b'

  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('a'), 'alpha');
  assert.equal(cache.get('c'), 'gamma');
  assert.equal(cache.size(), 2);

  clock = 1501;
  assert.equal(cache.get('a'), undefined);
  assert.equal(cache.get('c'), undefined);
  assert.equal(cache.size(), 0);
});

test('createInFlightDeduper shares concurrent promises and clears after rejection', async () => {
  const deduper = createInFlightDeduper<string>();
  let calls = 0;

  const [r1, r2] = await Promise.all([
    deduper.run('k1', async () => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 20));
      return 'translated';
    }),
    deduper.run('k1', async () => {
      calls += 1;
      return 'should-not-run';
    }),
  ]);

  assert.equal(r1, 'translated');
  assert.equal(r2, 'translated');
  assert.equal(calls, 1);
  assert.equal(deduper.size(), 0);

  await assert.rejects(() =>
    deduper.run('k2', async () => {
      calls += 1;
      throw new Error('transient');
    })
  );
  assert.equal(deduper.size(), 0);

  const recovered = await deduper.run('k2', async () => {
    calls += 1;
    return 'ok';
  });
  assert.equal(recovered, 'ok');
  assert.equal(calls, 3);
});
