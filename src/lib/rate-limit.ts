/**
 * Small in-memory fixed-window rate limiter, per client IP.
 * It lives in each server instance (Vercel Fluid reuses instances), so it is a first line of defence that
 * stops one client from burning the shared DexScreener / GeckoTerminal quotas; a WAF rule is stronger.
 */
type Bucket = { start: number; count: number }

export function createRateLimiter({ limit, windowMs, maxKeys = 10_000 }: { limit: number; windowMs: number; maxKeys?: number }) {
  const buckets = new Map<string, Bucket>()
  return function check(key: string, now = Date.now()): { ok: true } | { ok: false; retryAfterSec: number } {
    let b = buckets.get(key)
    if (!b || now - b.start >= windowMs) {
      if (!b && buckets.size >= maxKeys) {
        for (const [k, v] of buckets) if (now - v.start >= windowMs) buckets.delete(k)
        if (buckets.size >= maxKeys) buckets.delete(buckets.keys().next().value as string)
      }
      b = { start: now, count: 0 }
      buckets.set(key, b)
    }
    b.count++
    if (b.count > limit) return { ok: false, retryAfterSec: Math.max(1, Math.ceil((b.start + windowMs - now) / 1000)) }
    return { ok: true }
  }
}

/** Client IP as seen by Vercel's edge (first hop of x-forwarded-for). */
export function clientIp(headers: Headers) {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
}
