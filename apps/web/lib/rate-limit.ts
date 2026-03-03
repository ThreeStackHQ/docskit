/**
 * In-memory sliding-window rate limiter.
 *
 * Suitable for single-process deployments. For multi-process / edge,
 * replace the backing store with Redis (upstash/redis or ioredis).
 *
 * Usage:
 *   const result = rateLimit(request, { limit: 20, windowMs: 60_000 });
 *   if (!result.ok) return rateLimitedResponse(result.retryAfter);
 */

interface WindowEntry {
  count: number;
  windowStart: number;
}

const store = new Map<string, WindowEntry>();

// Prune expired windows every 5 minutes to prevent memory leaks
if (typeof setInterval !== "undefined") {
  setInterval(
    () => {
      const now = Date.now();
      for (const [key, entry] of store) {
        if (now - entry.windowStart > 5 * 60_000) {
          store.delete(key);
        }
      }
    },
    5 * 60_000
  );
}

export interface RateLimitOptions {
  /** Maximum requests per window */
  limit: number;
  /** Window size in milliseconds */
  windowMs: number;
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfter: number; // seconds
}

/**
 * Extract the real client IP from the request headers.
 * Works behind Vercel, Cloudflare, and generic reverse proxies.
 */
export function getClientIp(req: Request): string {
  const headers = req instanceof Request ? req.headers : (req as { headers: Headers }).headers;
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    headers.get("cf-connecting-ip") ??
    "unknown"
  );
}

/**
 * Check and increment the rate-limit counter for a given key.
 * @param key      Unique key (e.g. `${ip}:${route}`)
 * @param options  Limit configuration
 */
export function rateLimit(key: string, options: RateLimitOptions): RateLimitResult {
  const { limit, windowMs } = options;
  const now = Date.now();

  const entry = store.get(key);

  if (!entry || now - entry.windowStart >= windowMs) {
    // Start a fresh window
    store.set(key, { count: 1, windowStart: now });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }

  entry.count += 1;

  if (entry.count > limit) {
    const retryAfter = Math.ceil((windowMs - (now - entry.windowStart)) / 1000);
    return { ok: false, remaining: 0, retryAfter };
  }

  return { ok: true, remaining: limit - entry.count, retryAfter: 0 };
}

/**
 * Convenience: build a 429 Response with Retry-After header.
 */
export function rateLimitResponse(retryAfter: number): Response {
  return new Response(
    JSON.stringify({
      error: "Too many requests. Please slow down.",
      retryAfter,
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(retryAfter),
      },
    }
  );
}
