// Simple in-memory sliding-window rate limiter.
// NOTE: For a single-region MVP on Vercel this is adequate. For true
// multi-instance correctness, swap for Upstash Redis. Keyed per user AND per IP.

type Bucket = number[]; // timestamps (ms)

const store = new Map<string, Bucket>();

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 5; // 5 per minute

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function rateLimit(key: string, max = MAX_REQUESTS, windowMs = WINDOW_MS): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;

  const bucket = (store.get(key) ?? []).filter((t) => t > cutoff);

  if (bucket.length >= max) {
    const oldest = bucket[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, bucket);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  bucket.push(now);
  store.set(key, bucket);
  return { allowed: true, remaining: max - bucket.length, retryAfterSec: 0 };
}

// Best-effort cleanup so the map doesn't grow unbounded.
export function pruneRateLimitStore() {
  const cutoff = Date.now() - WINDOW_MS;
  for (const [key, bucket] of store.entries()) {
    const fresh = bucket.filter((t) => t > cutoff);
    if (fresh.length === 0) store.delete(key);
    else store.set(key, fresh);
  }
}
