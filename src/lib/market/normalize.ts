import type { Candle, ChainId, Timeframe, TokenPair } from "./types"
import { isChain } from "./types"

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : NaN
  return Number.isFinite(n) ? n : null
}

/** Normalise one DexScreener pair object (https://docs.dexscreener.com/api/reference). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function fromDexScreener(p: any): TokenPair | null {
  if (!p || !isChain(p.chainId)) return null
  const price = num(p.priceUsd)
  if (price === null || price <= 0) return null
  return {
    chainId: p.chainId as ChainId,
    dexId: String(p.dexId ?? ""),
    pairAddress: String(p.pairAddress),
    url: typeof p.url === "string" ? p.url : null,
    baseToken: { address: String(p.baseToken?.address ?? ""), name: String(p.baseToken?.name ?? "?"), symbol: String(p.baseToken?.symbol ?? "?") },
    quoteSymbol: String(p.quoteToken?.symbol ?? ""),
    priceUsd: price,
    liquidityUsd: num(p.liquidity?.usd),
    volume24h: num(p.volume?.h24),
    marketCap: num(p.marketCap),
    fdv: num(p.fdv),
    priceChange: { m5: num(p.priceChange?.m5), h1: num(p.priceChange?.h1), h24: num(p.priceChange?.h24) },
    txns24h: p.txns?.h24 ? { buys: num(p.txns.h24.buys) ?? 0, sells: num(p.txns.h24.sells) ?? 0 } : null,
    pairCreatedAt: num(p.pairCreatedAt),
    imageUrl: typeof p.info?.imageUrl === "string" ? p.info.imageUrl : null,
    websites: Array.isArray(p.info?.websites) ? p.info.websites.map((w: { url?: string }) => w?.url).filter(Boolean).slice(0, 3) : [],
    socials: Array.isArray(p.info?.socials) ? p.info.socials.filter((s: { url?: string }) => s?.url).slice(0, 4).map((s: { type?: string; url: string }) => ({ type: String(s.type ?? "lien"), url: s.url })) : [],
  }
}

/** GeckoTerminal OHLCV: `data.attributes.ohlcv_list` = [[ts, o, h, l, c, v], ...] newest first. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function fromGeckoOhlcv(json: any): Candle[] {
  const list = json?.data?.attributes?.ohlcv_list
  if (!Array.isArray(list)) return []
  const out: Candle[] = []
  for (const row of list) {
    if (!Array.isArray(row) || row.length < 6) continue
    const [time, open, high, low, close, volume] = row.map(Number)
    if ([time, open, high, low, close].some((x) => !Number.isFinite(x) || x <= 0)) continue
    out.push({ time, open, high, low, close, volume: Number.isFinite(volume) ? volume : 0 })
  }
  return dedupeSort(out)
}

export function dedupeSort(c: Candle[]) {
  const m = new Map<number, Candle>()
  for (const x of c) m.set(x.time, x)
  return [...m.values()].sort((a, b) => a.time - b.time)
}

export const GECKO_NETWORK: Record<ChainId, string> = { solana: "solana", ethereum: "eth", base: "base" }

export const TF_SECONDS: Record<Timeframe, number> = { "5m": 300, "15m": 900, "1h": 3600, "4h": 14400, "1d": 86400 }

export function geckoTimeframe(tf: Timeframe): { path: "minute" | "hour" | "day"; aggregate: number } {
  switch (tf) {
    case "5m": return { path: "minute", aggregate: 5 }
    case "15m": return { path: "minute", aggregate: 15 }
    case "1h": return { path: "hour", aggregate: 1 }
    case "4h": return { path: "hour", aggregate: 4 }
    case "1d": return { path: "day", aggregate: 1 }
  }
}

/** Merge consecutive candles into buckets of `seconds` (used by the mock provider). */
export function aggregate(c: Candle[], seconds: number): Candle[] {
  const out: Candle[] = []
  for (const x of c) {
    const t = Math.floor(x.time / seconds) * seconds
    const last = out[out.length - 1]
    if (last && last.time === t) {
      last.high = Math.max(last.high, x.high)
      last.low = Math.min(last.low, x.low)
      last.close = x.close
      last.volume += x.volume
    } else out.push({ ...x, time: t })
  }
  return out
}

/** Most traded first; liquidity only breaks ties. Exported for tests. */
export function byActivity(a: TokenPair, b: TokenPair) {
  return (b.volume24h ?? 0) - (a.volume24h ?? 0) || (b.liquidityUsd ?? 0) - (a.liquidityUsd ?? 0)
}
