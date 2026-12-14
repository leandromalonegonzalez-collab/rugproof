import type { Candle, MarketDataProvider, TokenPair } from "./types"
import { POPULAR } from "./popular"
import { fixtureFor } from "./fixtures"
import { aggregate, TF_SECONDS } from "./normalize"

/**
 * Offline provider (MARKET_PROVIDER=mock): replays real historical candles shifted to "now"
 * and makes a deterministic live price wiggle. Used for tests, previews and when APIs are down.
 */
const MOCK_META: Record<string, { liquidityUsd: number; marketCap: number; volume24h: number; createdDaysAgo: number }> = {
  Bonk: { liquidityUsd: 2_100_000, marketCap: 1_600_000_000, volume24h: 3_400_000, createdDaysAgo: 700 },
  WIF: { liquidityUsd: 4_800_000, marketCap: 1_070_000_000, volume24h: 9_100_000, createdDaysAgo: 1050 },
  POPCAT: { liquidityUsd: 1_300_000, marketCap: 225_000_000, volume24h: 1_200_000, createdDaysAgo: 900 },
  Fartcoin: { liquidityUsd: 3_200_000, marketCap: 553_000_000, volume24h: 6_500_000, createdDaysAgo: 600 },
}

/** Deterministic 10-second price wiggle around the last historical close. */
export function mockPrice(base: number, nowMs: number, seed = 1) {
  const t = Math.floor(nowMs / 10_000)
  const wave = Math.sin(t / 9 + seed) * 0.012 + Math.sin(t / 2.3 + seed * 3) * 0.004
  return base * (1 + wave)
}

function seedOf(s: string) {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 997
  return h
}

function shifted(candles: Candle[], interval: number, nowMs: number): Candle[] {
  if (!candles.length) return []
  const lastStart = Math.floor(nowMs / 1000 / interval) * interval
  const delta = lastStart - candles[candles.length - 1].time
  return candles.map((c) => ({ ...c, time: c.time + delta }))
}

function pairFor(p: (typeof POPULAR)[number], nowMs: number): TokenPair | null {
  const fx = fixtureFor(p.pairAddress, 3600)
  if (!fx) return null
  const last = fx.candles[fx.candles.length - 1]
  const dayAgo = fx.candles[Math.max(0, fx.candles.length - 25)]
  const price = mockPrice(last.close, nowMs, seedOf(p.symbol))
  const meta = MOCK_META[p.symbol] ?? { liquidityUsd: 500_000, marketCap: 50_000_000, volume24h: 200_000, createdDaysAgo: 120 }
  return {
    chainId: p.chainId, dexId: "mock", pairAddress: p.pairAddress, url: null,
    baseToken: { address: p.tokenAddress, name: p.name, symbol: p.symbol }, quoteSymbol: "SOL",
    priceUsd: price, liquidityUsd: meta.liquidityUsd, volume24h: meta.volume24h,
    marketCap: meta.marketCap * (price / last.close), fdv: meta.marketCap * (price / last.close),
    priceChange: { m5: (price / last.close - 1) * 100, h1: (price / last.open - 1) * 100, h24: (price / dayAgo.close - 1) * 100 },
    txns24h: { buys: 4200, sells: 3900 }, pairCreatedAt: nowMs - meta.createdDaysAgo * 86_400_000,
    imageUrl: null, websites: [], socials: [],
  }
}

export const mockProvider: MarketDataProvider = {
  name: "mock",
  async search(query) {
    const q = query.trim().toLowerCase()
    const now = Date.now()
    const data = POPULAR.filter((p) => !q || p.symbol.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.tokenAddress.toLowerCase() === q)
      .map((p) => pairFor(p, now)).filter((p): p is TokenPair => p !== null)
    return { ok: true, data, source: "Données simulées" }
  },
  async getPairs(chainId, addrs) {
    const now = Date.now()
    const data = POPULAR.filter((p) => p.chainId === chainId && addrs.includes(p.pairAddress)).map((p) => pairFor(p, now)).filter((p): p is TokenPair => p !== null)
    return { ok: true, data, source: "Données simulées" }
  },
  async getCandles(_chainId, pair, tf) {
    const sec = TF_SECONDS[tf]
    const fx = fixtureFor(pair, sec <= 900 ? 300 : 3600)
    if (!fx) return { ok: false, error: "unknown pair" }
    const base = fx.interval > sec ? fx.candles : aggregate(fx.candles, sec)
    const now = Date.now()
    const data = shifted(base, Math.max(sec, fx.interval), now)
    const meta = POPULAR.find((p) => p.pairAddress === pair)
    if (data.length && meta) {
      const last = data[data.length - 1]
      const live = mockPrice(fixtureFor(pair, 3600)!.candles.at(-1)!.close, now, seedOf(meta.symbol))
      data[data.length - 1] = { ...last, close: live, high: Math.max(last.high, live), low: Math.min(last.low, live) }
    }
    return { ok: true, data, source: "Données simulées (historique réel rejoué)" }
  },
}
