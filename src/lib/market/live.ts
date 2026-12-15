import { cacheLife } from "next/cache"
import type { Candle, ChainId, MarketDataProvider, MarketResult, Timeframe, TokenPair } from "./types"
import { byActivity, fromDexScreener, fromGeckoOhlcv, GECKO_NETWORK, geckoTimeframe } from "./normalize"

/**
 * Live provider: DexScreener (prices, liquidity, search; 300 req/min) + GeckoTerminal (OHLCV; ~10 req/min keyless).
 * Every upstream call goes through a server-side `use cache` helper so all users share one upstream request.
 */
const DEX = "https://api.dexscreener.com"
const GECKO = "https://api.geckoterminal.com/api/v2"

type Fetched = { ok: true; json: unknown } | { ok: false; error: string }

async function fetchJson(url: string, accept: string): Promise<Fetched> {
  try {
    const res = await fetch(url, { headers: { accept }, signal: AbortSignal.timeout(8000) })
    if (!res.ok) return { ok: false, error: `upstream ${res.status}` }
    return { ok: true, json: await res.json() }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.name : "network" }
  }
}

async function cachedDex(path: string): Promise<Fetched> {
  "use cache"
  const r = await fetchJson(DEX + path, "application/json")
  if (r.ok) cacheLife({ stale: 5, revalidate: 8, expire: 60 })
  else cacheLife({ stale: 2, revalidate: 2, expire: 5 })
  return r
}

async function cachedGecko(path: string, revalidate: number): Promise<Fetched> {
  "use cache"
  const r = await fetchJson(GECKO + path, "application/json;version=20230203")
  if (r.ok) cacheLife({ stale: Math.min(revalidate, 30), revalidate, expire: revalidate * 10 })
  else cacheLife({ stale: 5, revalidate: 10, expire: 20 })
  return r
}

function pairsOf(json: unknown): TokenPair[] {
  const j = json as { pairs?: unknown[]; pair?: unknown } | unknown[] | null
  const arr = Array.isArray(j) ? j : j?.pairs ?? (j?.pair ? [j.pair] : [])
  return (arr ?? []).map(fromDexScreener).filter((p): p is TokenPair => p !== null)
}

export const liveProvider: MarketDataProvider = {
  name: "dexscreener+geckoterminal",

  async search(query): Promise<MarketResult<TokenPair[]>> {
    const r = await cachedDex(`/latest/dex/search?q=${encodeURIComponent(query.trim().slice(0, 64))}`)
    if (!r.ok) return r
    // Keep the most liquid pair per token so one token doesn't flood the list.
    const best = new Map<string, TokenPair>()
    for (const p of pairsOf(r.json)) {
      const k = `${p.chainId}:${p.baseToken.address}`
      const cur = best.get(k)
      if (!cur || (p.liquidityUsd ?? 0) > (cur.liquidityUsd ?? 0)) best.set(k, p)
    }
    // Rank by real trading activity: a copycat pool can show big "liquidity" with zero volume.
    const data = [...best.values()].sort(byActivity).slice(0, 20)
    return { ok: true, data, source: "DexScreener" }
  },

  async getPairs(chainId: ChainId, addrs: string[]): Promise<MarketResult<TokenPair[]>> {
    if (!addrs.length) return { ok: true, data: [], source: "DexScreener" }
    const ids = [...new Set(addrs)].slice(0, 30).sort().join(",")
    const r = await cachedDex(`/latest/dex/pairs/${chainId}/${ids}`)
    if (!r.ok) return r
    return { ok: true, data: pairsOf(r.json), source: "DexScreener" }
  },

  async getCandles(chainId: ChainId, pair: string, tf: Timeframe): Promise<MarketResult<Candle[]>> {
    const g = geckoTimeframe(tf)
    const revalidate = tf === "5m" ? 60 : tf === "15m" ? 120 : tf === "1d" ? 1800 : 300
    const r = await cachedGecko(`/networks/${GECKO_NETWORK[chainId]}/pools/${pair}/ohlcv/${g.path}?aggregate=${g.aggregate}&limit=300&currency=usd`, revalidate)
    if (!r.ok) return r
    return { ok: true, data: fromGeckoOhlcv(r.json), source: "GeckoTerminal" }
  },
}

