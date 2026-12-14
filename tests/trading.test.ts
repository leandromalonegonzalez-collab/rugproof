import { describe, expect, it } from "vitest"
import {
  buyExecution, sellExecution, executeBuy, executeSell, feeFor, guardrails, positionSizeUsd, riskReward,
  computeStats, maxDrawdown, triggeredExit, orderTriggered, unrealizedPnl, type MarketRef, type Fill,
} from "@/lib/logic/trading"
import { tradeRewards } from "@/lib/logic/trade-rewards"

const M: MarketRef = { chainId: "solana", pairAddress: "PAIR", tokenAddress: "TOK", symbol: "TST", name: "Test" }

describe("slippage model (constant product)", () => {
  it("buy price rises with size and falls with liquidity", () => {
    const small = buyExecution(1, 100, 1_000_000)
    const big = buyExecution(1, 10_000, 1_000_000)
    const thin = buyExecution(1, 100, 20_000)
    expect(small.price).toBeGreaterThan(1)
    expect(big.slippagePct).toBeGreaterThan(small.slippagePct)
    expect(thin.slippagePct).toBeCloseTo(1, 5) // 100 / (20000/2)
    expect(small.qty * small.price).toBeCloseTo(100, 8)
  })
  it("sell price is below market and uses default liquidity when unknown", () => {
    const s = sellExecution(2, 1000, null)
    expect(s.price).toBeLessThan(2)
    expect(s.usd).toBeCloseTo(1000 * s.price, 8)
  })
  it("fees include 0.3 % and the network fee", () => {
    expect(feeFor(100)).toBeCloseTo(0.32, 10)
  })
})

describe("orders", () => {
  it("rejects invalid buys", () => {
    expect(executeBuy({ market: M, marketPrice: 1, usd: 2000, cash: 1000, liquidityUsd: 1e6, stopLoss: null, takeProfit: null, reason: "test raison" }).ok).toBe(false)
    expect(executeBuy({ market: M, marketPrice: 1, usd: 10, cash: 1000, liquidityUsd: 1e6, stopLoss: 1.1, takeProfit: null, reason: "x" }).ok).toBe(false)
    expect(executeBuy({ market: M, marketPrice: 1, usd: 10, cash: 1000, liquidityUsd: 1e6, stopLoss: null, takeProfit: 0.9, reason: "x" }).ok).toBe(false)
  })
  it("round trip at the same price loses fees and slippage", () => {
    const b = executeBuy({ market: M, marketPrice: 1, usd: 100, cash: 1000, liquidityUsd: 100_000, stopLoss: 0.9, takeProfit: null, reason: "rebond support" })
    if (!b.ok) throw new Error(b.error)
    const s = executeSell({ position: b.position, marketPrice: 1, liquidityUsd: 100_000 })
    if (!s.ok) throw new Error(s.error)
    expect(s.fill.realizedPnl!).toBeLessThan(0)
    expect(s.fill.realizedPnl!).toBeGreaterThan(-5)
    expect(s.remaining).toBeNull()
  })
  it("partial sell keeps proportional cost basis", () => {
    const b = executeBuy({ market: M, marketPrice: 1, usd: 100, cash: 1000, liquidityUsd: 1e9, stopLoss: null, takeProfit: null, reason: "partiel" })
    if (!b.ok) throw new Error()
    const s = executeSell({ position: b.position, marketPrice: 2, qty: b.position.qty / 2, liquidityUsd: 1e9 })
    if (!s.ok) throw new Error()
    expect(s.remaining!.qty).toBeCloseTo(b.position.qty / 2, 8)
    expect(s.remaining!.costUsd).toBeCloseTo(b.position.costUsd / 2, 8)
    expect(s.fill.realizedPnl!).toBeGreaterThan(45)
  })
  it("stop-loss / take-profit / limit triggers", () => {
    const b = executeBuy({ market: M, marketPrice: 1, usd: 10, cash: 100, liquidityUsd: 1e6, stopLoss: 0.8, takeProfit: 1.5, reason: "trigger test" })
    if (!b.ok) throw new Error()
    expect(triggeredExit(b.position, 0.9)).toBeNull()
    expect(triggeredExit(b.position, 0.79)).toBe("stop-loss")
    expect(triggeredExit(b.position, 1.6)).toBe("take-profit")
    const base = { ...M, id: "o", triggerPrice: 0.5, stopLoss: null, takeProfit: null, reason: "", createdAt: 0 }
    expect(orderTriggered({ ...base, kind: "limit-buy" }, 0.49)).toBe(true)
    expect(orderTriggered({ ...base, kind: "limit-buy" }, 0.6)).toBe(false)
    expect(orderTriggered({ ...base, kind: "limit-sell" }, 0.6)).toBe(true)
  })
  it("unrealized PnL", () => {
    const b = executeBuy({ market: M, marketPrice: 1, usd: 100, cash: 1000, liquidityUsd: 1e12, stopLoss: null, takeProfit: null, reason: "pnl test" })
    if (!b.ok) throw new Error()
    const u = unrealizedPnl(b.position, 1.1)
    expect(u.pct).toBeGreaterThan(9.5)
    expect(u.pct).toBeLessThan(10)
  })
})

describe("risk tools", () => {
  it("guardrails flag size > 10 %, missing stop and missing reason", () => {
    const w = guardrails({ usd: 200, equity: 1000, stopLoss: null, reason: "", liquidityUsd: 5000 }).map((x) => x.code)
    expect(w).toEqual(expect.arrayContaining(["size", "no-sl", "reason", "liq-low"]))
    expect(guardrails({ usd: 50, equity: 1000, stopLoss: 0.9, reason: "raison valable", liquidityUsd: 1e6 })).toHaveLength(0)
  })
  it("position size risks exactly the given % at the stop", () => {
    const usd = positionSizeUsd(1000, 1, 1, 0.9) // lose 10 % per $ → 100 $ position loses 10 $
    expect(usd).toBeCloseTo(100, 8)
    expect(positionSizeUsd(1000, 1, 1, 1.1)).toBe(0)
  })
  it("risk/reward", () => {
    expect(riskReward(1, 0.9, 1.3)).toBeCloseTo(3, 8)
    expect(riskReward(1, 1.1, 1.3)).toBeNull()
  })
  it("max drawdown", () => {
    expect(maxDrawdown([100, 120, 90, 130, 65])).toBeCloseTo(0.5, 8) // fraction
    expect(maxDrawdown([100, 110, 120])).toBe(0)
  })
})

const fill = (side: "buy" | "sell", pnl: number | null, sl = true): Fill => ({
  ...M, id: Math.random().toString(), side, qty: 1, price: 1, marketPrice: 1, feeUsd: 0, slippagePct: 0, usd: 10,
  realizedPnl: pnl, hadStopLoss: sl, trigger: "market", reason: "une raison écrite", at: 0,
})

describe("stats & rewards", () => {
  it("computes winrate, expectancy and stop usage", () => {
    const h = [fill("buy", null), fill("buy", null, false), fill("sell", 10), fill("sell", -5), fill("sell", -5)]
    const s = computeStats(h, [{ t: 0, v: 1000 }, { t: 1, v: 900 }, { t: 2, v: 950 }])
    expect(s.trades).toBe(3)
    expect(s.winrate).toBeCloseTo(1 / 3, 8)
    expect(s.totalPnl).toBe(0)
    expect(s.expectancy).toBeCloseTo(0, 8)
    expect(s.withStopLossPct).toBe(50)
    expect(s.maxDrawdownPct).toBeCloseTo(10, 8)
  })
  it("rewards discipline, not profit", () => {
    const buys = Array.from({ length: 10 }, () => fill("buy", null))
    const r = tradeRewards(buys, buys.slice(0, 1), [])
    expect(r.badges).toEqual(["first-trade", "stop-loss-hero", "journal-5"])
    expect(r.xp).toBe(5)
    expect(tradeRewards([fill("sell", 1000)], [fill("sell", 1000)], []).xp).toBe(0)
  })
})
