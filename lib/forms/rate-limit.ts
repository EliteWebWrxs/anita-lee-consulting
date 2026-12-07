/**
 * Basic fixed-window rate limit, in memory. Per server instance only: on
 * Vercel each function instance has its own counter, so this slows a single
 * abuser down but is not a hard global limit. Turnstile is the main guard.
 * Swap for a shared store (Upstash/Vercel KV) if abuse appears.
 */
export type RateLimiter = { take(key: string, now?: number): boolean; reset(): void };

export function createRateLimiter(limit: number, windowMs: number, maxKeys = 5_000): RateLimiter {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return {
    take(key, now = Date.now()) {
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        if (hits.size >= maxKeys) {
          for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
          if (hits.size >= maxKeys) hits.clear();
        }
        hits.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }
      entry.count += 1;
      return entry.count <= limit;
    },
    reset() {
      hits.clear();
    },
  };
}
