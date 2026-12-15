import { describe, expect, it } from "vitest"
import { FIXTURES } from "@/lib/market/fixtures"
import { BOTS, BOT_START, backtest, lessons, robustness, sma, windows } from "@/lib/logic/bots"

const flat = (n: number, p = 1) => Array.from({ length: n }, (_, i) => ({ time: i * 60, open: p, high: p, low: p, close: p, volume: 1 }))
const path = (prices: number[]) => prices.map((p, i) => ({ time: i * 60, open: p, high: p, low: p, close: p, volume: 1 }))

describe("bots de démo", () => {
  it("sma", () => {
    expect(sma([1, 2, 3, 4], 2, 3)).toBe(3.5)
    expect(sma([1, 2], 3, 1)).toBeNull()
  })

  it("no signal on a flat market: no trade, capital intact", () => {
    for (const b of BOTS.filter((x) => x.id !== "hasard")) {
      const r = backtest(b.id, flat(120), b.defaults)
      expect(r.trades).toHaveLength(0)
      expect(r.end).toBe(BOT_START)
    }
  })

  it("the stop-loss caps a falling-knife trade; without stop the loss is bigger", () => {
    // spike to 2 then a steady crash to 0.2: the dip buyer buys and the price keeps falling
    const prices = [...Array(30).fill(1), 2, ...Array.from({ length: 60 }, (_, i) => 2 * (1 - (i + 1) * 0.015))]
    const withStop = backtest("rebond", path(prices), { sizePct: 10, slPct: 10, tpPct: 50 })
    const noStop = backtest("rebond", path(prices), { sizePct: 10, slPct: null, tpPct: 50 })
    expect(withStop.trades[0].exitKind).toBe("stop-loss")
    expect(withStop.trades[0].pnlPct).toBeGreaterThan(-12)
    expect(noStop.worstTradePct).toBeLessThan(withStop.worstTradePct)
    expect(lessons(noStop, { sizePct: 10, slPct: null, tpPct: 50 }).join(" ")).toContain("Sans stop-loss")
  })

  it("never risks more than the cash and is deterministic for a seed", () => {
    const w = windows(FIXTURES, 5, 3)
    for (const b of BOTS) for (const win of w) {
      const a = backtest(b.id, win.candles, b.defaults, { seed: 9 })
      const c = backtest(b.id, win.candles, b.defaults, { seed: 9 })
      expect(a.end).toBe(c.end)
      expect(a.end).toBeGreaterThan(0)
      expect(a.equity.every((e) => e.value > 0)).toBe(true)
      for (const t of a.trades) expect(t.usdIn).toBeLessThanOrEqual(BOT_START * 2 * b.defaults.sizePct / 100)
    }
  })

  it("robustness test over many sessions reports a spread, not a promise", () => {
    const r = robustness("tendance", BOTS[0].defaults, windows(FIXTURES, 30, 1))
    expect(r.runs).toHaveLength(30)
    expect(r.worst).toBeLessThanOrEqual(r.median)
    expect(r.median).toBeLessThanOrEqual(r.best)
  })
})
