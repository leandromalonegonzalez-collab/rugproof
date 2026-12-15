import type { MarketResult } from "@/lib/market/types"
import { clientIp, createRateLimiter } from "@/lib/rate-limit"

// 120 requests / minute / IP across all market routes: normal use (10 s polling + search) stays far below.
const limiter = createRateLimiter({ limit: 120, windowMs: 60_000 })

/** Returns a 429 response when the caller exceeded its budget, otherwise null. */
export function rateLimited(req: Request) {
  const r = limiter(clientIp(req.headers))
  if (r.ok) return null
  return Response.json(
    { ok: false, error: "Trop de requêtes. Réessaie dans un instant." },
    { status: 429, headers: { "retry-after": String(r.retryAfterSec), "cache-control": "no-store" } },
  )
}

export function respond<T>(r: MarketResult<T>, sMaxAge: number) {
  if (!r.ok) {
    return Response.json({ ok: false, error: "Données de marché indisponibles pour le moment." }, { status: 502, headers: { "cache-control": "no-store" } })
  }
  return Response.json(r, { headers: { "cache-control": `public, s-maxage=${sMaxAge}, stale-while-revalidate=${sMaxAge * 2}` } })
}

export const bad = (msg: string) => Response.json({ ok: false, error: msg }, { status: 400 })
