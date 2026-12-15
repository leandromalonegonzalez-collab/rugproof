import { describe, expect, it } from "vitest"
import { rng } from "@/lib/logic/exam"
import { FIXTURES } from "@/lib/market/fixtures"
import { evaluateEntry, makeRound, simulateExit, PAST, FUTURE } from "@/lib/logic/games/entry"
import { makeCalcQuestion, checkCalc } from "@/lib/logic/games/position-calc"
import { scoreReplay, replayWindow } from "@/lib/logic/games/replay"
import { SCAM_SCENARIOS } from "@/content/scam-scenarios"
import { findTerm } from "@/content/glossary"
import { positionSizeUsd } from "@/lib/logic/trading"
import { analyzeRound, modelPlan, trendOf } from "@/lib/logic/games/entry-analysis"

const c = (o: number, h: number, l: number, cl: number, t = 0) => ({ time: t, open: o, high: h, low: l, close: cl, volume: 1 })

describe("Entrée ou pas ?", () => {
  it("draws rounds from real fixtures with past and future windows", () => {
    const r = rng(42)
    for (let i = 0; i < 50; i++) {
      const round = makeRound(FIXTURES, r)
      expect(round.past).toHaveLength(PAST)
      expect(round.future).toHaveLength(FUTURE)
      expect(round.future[0].time).toBeGreaterThan(round.past[PAST - 1].time)
    }
  })
  it("assumes the stop first when SL and TP hit in the same candle", () => {
    expect(simulateExit(1, [c(1, 1.5, 0.5, 1)], 10, 20).exit).toBe("stop-loss")
    expect(simulateExit(1, [c(1, 1.05, 0.99, 1), c(1, 1.25, 1, 1.2)], 10, 20)).toMatchObject({ exit: "take-profit", index: 1 })
  })
  const crash = { seriesIndex: 0, symbol: "T", interval: 3600, situation: "flat" as const, holdingEntry: null, past: Array.from({ length: PAST }, () => c(1, 1, 1, 1)), future: Array.from({ length: FUTURE }, (_, i) => c(1 - i * 0.02, 1 - i * 0.02, 1 - (i + 1) * 0.02, 1 - (i + 1) * 0.02)) }
  it("a stopped-out buy with a plan scores better than an unprotected buy", () => {
    const withStop = evaluateEntry(crash, { choice: "buy", slPct: 10, tpPct: 25 })
    const noStop = evaluateEntry(crash, { choice: "buy", slPct: null, tpPct: null })
    expect(withStop.exit).toBe("stop-loss")
    expect(withStop.returnPct).toBeCloseTo(-10, 6)
    expect(withStop.score).toBeGreaterThan(noStop.score)
    expect(noStop.score).toBe(0)
  })
  it("waiting before a crash is a top decision", () => {
    expect(evaluateEntry(crash, { choice: "wait", slPct: null, tpPct: null }).score).toBe(100)
  })
})

describe("Calcul de position", () => {
  it("answers match positionSizeUsd and accept ±5 %", () => {
    const r = rng(7)
    for (let i = 0; i < 30; i++) {
      const q = makeCalcQuestion(r)
      expect(q.answer).toBeCloseTo(positionSizeUsd(q.capital, q.riskPct, q.entry, q.stop), 6)
      expect(checkCalc(q, q.answer * 1.04)).toBe(true)
      expect(checkCalc(q, q.answer * 1.2)).toBe(false)
    }
  })
})

describe("Replay", () => {
  it("scores discipline over profit", () => {
    const reckless = scoreReplay({ trades: 3, withStop: 0, maxDrawdownPct: 35, maxSizePct: 60, pnlPct: 20 })
    const careful = scoreReplay({ trades: 3, withStop: 3, maxDrawdownPct: 4, maxSizePct: 5, pnlPct: -2 })
    expect(careful.score).toBeGreaterThan(reckless.score)
  })
  it("windows stay inside the series", () => {
    const w = replayWindow(FIXTURES[0].candles, rng(1))
    expect(w.warm).toHaveLength(48)
    expect(w.play).toHaveLength(120)
  })
})

describe("Scam ou pas ?", () => {
  it("has enough balanced scenarios with valid glossary links", () => {
    expect(SCAM_SCENARIOS.length).toBeGreaterThanOrEqual(20)
    expect(new Set(SCAM_SCENARIOS.map((s) => s.id)).size).toBe(SCAM_SCENARIOS.length)
    expect(SCAM_SCENARIOS.filter((s) => !s.scam).length).toBeGreaterThanOrEqual(5)
    for (const s of SCAM_SCENARIOS) if (s.term) expect(findTerm(s.term), s.term).toBeTruthy()
  })
})


describe("Entrée ou pas ? — correction", () => {
  const mk = (closes: number[], spread = 0.01) => closes.map((c, i) => ({ time: i * 3600, open: c, high: c * (1 + spread), low: c * (1 - spread), close: c, volume: 1 }))
  const up = mk(Array.from({ length: 72 }, (_, i) => 100 + i))
  const down = mk(Array.from({ length: 72 }, (_, i) => 200 - i))

  it("detects trends from the visible candles only", () => {
    expect(trendOf(up)).toBe("up")
    expect(trendOf(down)).toBe("down")
  })
  it("places the model stop below support and keeps it between 3 % and 25 %", () => {
    const p = modelPlan(up)
    const price = up.at(-1)!.close
    const support = Math.min(...up.slice(-24).map((c) => c.low))
    expect(p.slPrice).toBeLessThan(support + 1e-9)
    expect(p.slPct).toBeGreaterThanOrEqual(3)
    expect(p.slPct).toBeLessThanOrEqual(25)
    expect(p.tpPrice).toBeGreaterThan(price)
    expect(p.rr).toBeGreaterThanOrEqual(1.5)
  })
  it("says wait in a downtrend, and names the right hindsight answer", () => {
    const future = mk(Array.from({ length: 24 }, (_, i) => 128 - i * 2))
    const a = analyzeRound({ seriesIndex: 0, symbol: "x", interval: 3600, past: down, future, situation: "flat", holdingEntry: null })
    expect(a.suggested).toBe("wait")
    expect(a.best).toBe("wait")
    expect(a.reading.join(" ")).toMatch(/couteau/)
    expect(a.hindsight[0]).toContain("attendre")
  })
})

it("correction is well-formed on 300 real-data rounds", () => {
  const r = rng(42)
  for (let k = 0; k < 300; k++) {
    const a = analyzeRound(makeRound(FIXTURES, r))
    for (const n of [a.plan.slPct, a.plan.tpPct, a.plan.rr, a.atrPct, a.planResult.returnPct]) expect(Number.isFinite(n)).toBe(true)
    expect(a.plan.slPct).toBeGreaterThanOrEqual(3)
    expect(a.plan.slPct).toBeLessThanOrEqual(25)
    expect(a.reading.length).toBeGreaterThanOrEqual(4)
  }
})
