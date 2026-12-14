import raw from "@/content/market-fixtures/candles.json"
import type { Candle } from "./types"

/**
 * Real historical candles (GeckoTerminal, fetched Dec 2026) stored compactly:
 * each row = [index, open, high, low, close, volumeUsd] with prices multiplied by `scale`
 * and time = t0 + index * interval. Used by the mock provider, the tests and the mini-games.
 */
interface RawSeries { symbol: string; pool: string; interval: number; t0: number; scale: number; candles: number[][] }

export interface FixtureSeries { symbol: string; pool: string; interval: number; candles: Candle[] }

export const FIXTURES: FixtureSeries[] = (raw as RawSeries[]).map((s) => ({
  symbol: s.symbol,
  pool: s.pool,
  interval: s.interval,
  candles: s.candles.map(([i, o, h, l, c, v]) => ({
    time: s.t0 + i * s.interval,
    open: o / s.scale, high: h / s.scale, low: l / s.scale, close: c / s.scale, volume: v,
  })),
}))

export function fixtureFor(pool: string, interval?: number) {
  const all = FIXTURES.filter((f) => f.pool === pool)
  if (!all.length) return null
  if (interval) {
    const exact = all.find((f) => f.interval === interval)
    if (exact) return exact
  }
  return all.sort((a, b) => a.interval - b.interval)[0]
}
