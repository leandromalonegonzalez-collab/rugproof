import { describe, expect, it } from "vitest"
import { fromDexScreener, fromGeckoOhlcv, aggregate, geckoTimeframe, byActivity } from "@/lib/market/normalize"
import { FIXTURES, fixtureFor } from "@/lib/market/fixtures"
import { mockProvider, mockPrice } from "@/lib/market/mock"
import { POPULAR } from "@/lib/market/popular"
import { isAddress, type TokenPair } from "@/lib/market/types"
import { pairFlags } from "@/components/trading/pair-badges"

describe("normalisation", () => {
  it("parses a DexScreener pair (string prices, nested info)", () => {
    const p = fromDexScreener({
      chainId: "solana", dexId: "raydium", url: "https://dexscreener.com/solana/x", pairAddress: "PAIR",
      baseToken: { address: "TOK", name: "Tok", symbol: "TOK" }, quoteToken: { symbol: "SOL" },
      priceUsd: "0.0001234", liquidity: { usd: 12345 }, volume: { h24: 999 }, priceChange: { h24: -12.5 },
      txns: { h24: { buys: 10, sells: 1 } }, marketCap: 100000, pairCreatedAt: 1700000000000,
      info: { websites: [{ url: "https://a.b" }], socials: [{ type: "twitter", url: "https://x.com/a" }] },
    })
    expect(p?.priceUsd).toBeCloseTo(0.0001234, 12)
    expect(p?.liquidityUsd).toBe(12345)
    expect(p?.priceChange.m5).toBeNull()
    expect(p?.websites).toEqual(["https://a.b"])
  })
  it("rejects unsupported chains and missing prices", () => {
    expect(fromDexScreener({ chainId: "tron", priceUsd: "1" })).toBeNull()
    expect(fromDexScreener({ chainId: "solana" })).toBeNull()
  })
  it("parses GeckoTerminal OHLCV newest-first into ascending candles", () => {
    const c = fromGeckoOhlcv({ data: { attributes: { ohlcv_list: [[200, 1, 2, 0.5, 1.5, 10], [100, 1, 1, 1, 1, 0], [100, 1, 1, 1, 1, 0], [300, 0, 0, 0, 0, 0]] } } })
    expect(c.map((x) => x.time)).toEqual([100, 200])
    expect(fromGeckoOhlcv({})).toEqual([])
  })
  it("maps timeframes and aggregates", () => {
    expect(geckoTimeframe("4h")).toEqual({ path: "hour", aggregate: 4 })
    const agg = aggregate([
      { time: 0, open: 1, high: 2, low: 1, close: 1.5, volume: 1 },
      { time: 300, open: 1.5, high: 3, low: 0.5, close: 2, volume: 2 },
      { time: 900, open: 2, high: 2, low: 2, close: 2, volume: 1 },
    ], 900)
    expect(agg).toEqual([{ time: 0, open: 1, high: 3, low: 0.5, close: 2, volume: 3 }, { time: 900, open: 2, high: 2, low: 2, close: 2, volume: 1 }])
  })
})

describe("fixtures & mock provider", () => {
  it("fixtures are real, consistent candles", () => {
    expect(FIXTURES.length).toBeGreaterThanOrEqual(6)
    for (const f of FIXTURES) {
      expect(f.candles.length).toBeGreaterThan(200)
      for (const c of f.candles) {
        expect(c.high).toBeGreaterThanOrEqual(Math.max(c.open, c.close) * 0.9999)
        expect(c.low).toBeLessThanOrEqual(Math.min(c.open, c.close) * 1.0001)
      }
    }
    for (const p of POPULAR) { expect(isAddress(p.pairAddress)).toBe(true); expect(fixtureFor(p.pairAddress, 3600)).not.toBeNull() }
  })
  it("mock provider serves pairs, search and candles ending now", async () => {
    const pairs = await mockProvider.getPairs("solana", POPULAR.map((p) => p.pairAddress))
    expect(pairs.ok && pairs.data.length).toBe(POPULAR.length)
    const s = await mockProvider.search("wif")
    expect(s.ok && s.data[0].baseToken.symbol).toBe("WIF")
    const c = await mockProvider.getCandles("solana", POPULAR[1].pairAddress, "15m")
    if (!c.ok) throw new Error()
    expect(c.data.at(-1)!.time).toBeGreaterThan(Date.now() / 1000 - 3600)
    expect((await mockProvider.getCandles("solana", "unknown", "1h")).ok).toBe(false)
  })
  it("mock price is deterministic per 10 s and stays near the base", () => {
    expect(mockPrice(1, 1_000_000)).toBe(mockPrice(1, 1_005_000))
    for (let t = 0; t < 1e7; t += 77_777) { const p = mockPrice(1, t); expect(p).toBeGreaterThan(0.98); expect(p).toBeLessThan(1.02) }
  })
  it("flags risky pools", () => {
    const base = { chainId: "solana" as const, dexId: "x", pairAddress: "p", url: null, baseToken: { address: "a", name: "n", symbol: "s" }, quoteSymbol: "SOL", priceUsd: 1, volume24h: 1, marketCap: 1, fdv: 1, priceChange: { m5: 0, h1: 0, h24: 0 }, imageUrl: null, websites: [], socials: [] }
    const flags = pairFlags({ ...base, liquidityUsd: 5000, pairCreatedAt: Date.now() - 3_600_000, txns24h: { buys: 100, sells: 2 } }).map((f) => f.text)
    expect(flags).toEqual(expect.arrayContaining(["Liquidité < 20 k$", "Pool < 24 h", "Très peu de ventes (honeypot ?)", "Presque aucun échange en 24 h"]))
  })
  it("search ranks real activity above a liquid but dead copycat pool", () => {
    const mk = (id: string, liquidityUsd: number, volume24h: number) => ({ pairAddress: id, liquidityUsd, volume24h }) as TokenPair
    const ranked = [mk("copycat", 1_700_000, 0.6), mk("real", 170_000, 82_000)].sort(byActivity)
    expect(ranked[0].pairAddress).toBe("real")
  })
})
