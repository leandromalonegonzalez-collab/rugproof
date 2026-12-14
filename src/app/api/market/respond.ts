import type { MarketResult } from "@/lib/market/types"

export function respond<T>(r: MarketResult<T>, sMaxAge: number) {
  if (!r.ok) {
    return Response.json({ ok: false, error: "Données de marché indisponibles pour le moment." }, { status: 502, headers: { "cache-control": "no-store" } })
  }
  return Response.json(r, { headers: { "cache-control": `public, s-maxage=${sMaxAge}, stale-while-revalidate=${sMaxAge * 2}` } })
}

export const bad = (msg: string) => Response.json({ ok: false, error: msg }, { status: 400 })
