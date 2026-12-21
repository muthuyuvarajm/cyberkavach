export interface BoundedTtlCache<V> {
  get: (key: string) => V | undefined;
  set: (key: string, value: V) => void;
  delete: (key: string) => boolean;
  size: () => number;
  clear: () => void;
}

/**
 * Lightweight bounded LRU + TTL in-memory cache using Map insertion order.
 * Only store redacted/sanitized payloads and outputs in translation caches.
 */
export function createBoundedTtlCache<V>(options: {
  maxEntries: number;
  ttlMs: number;
  now?: () => number;
}): BoundedTtlCache<V> {
  const maxEntries = Math.max(1, Math.floor(options.maxEntries));
  const ttlMs = Math.max(1, Math.floor(options.ttlMs));
  const now = options.now ?? (() => Date.now());
  const entries = new Map<string, { value: V; expiresAt: number }>();

  return {
    get(key: string): V | undefined {
      const entry = entries.get(key);
      if (!entry) return undefined;
      if (now() >= entry.expiresAt) {
        entries.delete(key);
        return undefined;
      }
      // Refresh recency for LRU eviction
      entries.delete(key);
      entries.set(key, entry);
      return entry.value;
    },
    set(key: string, value: V): void {
      if (entries.has(key)) {
        entries.delete(key);
      } else if (entries.size >= maxEntries) {
        const oldestKey = entries.keys().next().value;
        if (typeof oldestKey === 'string') {
          entries.delete(oldestKey);
        }
      }
      entries.set(key, { value, expiresAt: now() + ttlMs });
    },
    delete(key: string): boolean {
      return entries.delete(key);
    },
    size(): number {
      return entries.size;
    },
    clear(): void {
      entries.clear();
    },
  };
}

/**
 * Deduplicates concurrent async work sharing the same key so rapid clicks
 * or simultaneous requests share a single upstream network/model call.
 */
export function createInFlightDeduper<V>() {
  const pending = new Map<string, Promise<V>>();

  return {
    run(key: string, task: () => Promise<V>): Promise<V> {
      const existing = pending.get(key);
      if (existing) return existing;

      const promise = task().finally(() => {
        if (pending.get(key) === promise) {
          pending.delete(key);
        }
      });
      pending.set(key, promise);
      return promise;
    },
    size(): number {
      return pending.size;
    },
  };
}
