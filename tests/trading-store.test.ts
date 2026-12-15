import { beforeEach, describe, expect, it } from "vitest"
import { usePortfolio, equityOf, quoteKey, START_BALANCE } from "@/lib/trading-store"
import { feeFor, type MarketRef } from "@/lib/logic/trading"

const M: MarketRef = { chainId: "solana", pairAddress: "PAIR", tokenAddress: "TOK", symbol: "TST", name: "Test" }
const limitBuy = (usdAmount: number, triggerPrice = 0.5) => ({
  ...M, kind: "limit-buy" as const, triggerPrice, usdAmount, stopLoss: null, takeProfit: null, reason: "test de réserve",
})
const q = (price: number) => ({ [quoteKey(M.chainId, M.pairAddress)]: { price, liquidityUsd: 1_000_000 } })

describe("limit buy cash reservation", () => {
  beforeEach(() => usePortfolio.getState().reset())

  it("locks amount + fees at placement and keeps equity unchanged", () => {
    const r = usePortfolio.getState().placeLimit(limitBuy(400))
    expect(r.ok).toBe(true)
    const s = usePortfolio.getState()
    expect(s.cash).toBeCloseTo(START_BALANCE - 400 - feeFor(400))
    expect(equityOf(s, q(1))).toBeCloseTo(START_BALANCE)
  })

  it("refuses an order the cash cannot cover, including other reserved orders", () => {
    expect(usePortfolio.getState().placeLimit(limitBuy(600)).ok).toBe(true)
    expect(usePortfolio.getState().placeLimit(limitBuy(600)).ok).toBe(false)
    expect(usePortfolio.getState().orders).toHaveLength(1)
  })

  it("cancel gives the reserve back", () => {
    usePortfolio.getState().placeLimit(limitBuy(400))
    usePortfolio.getState().cancelOrder(usePortfolio.getState().orders[0].id)
    expect(usePortfolio.getState().cash).toBeCloseTo(START_BALANCE)
  })

  it("fills from the reserve even after the free cash was spent", () => {
    usePortfolio.getState().placeLimit(limitBuy(400))
    const free = usePortfolio.getState().cash
    usePortfolio.getState().buy({ market: M, quote: { price: 1, liquidityUsd: 1_000_000 }, usd: free - feeFor(free) - 0.01, stopLoss: null, takeProfit: null, reason: "dépense tout" })
    const fills = usePortfolio.getState().tick(q(0.49))
    expect(fills.map((f) => f.trigger)).toEqual(["limit"])
    expect(usePortfolio.getState().orders).toHaveLength(0)
    expect(usePortfolio.getState().cash).toBeGreaterThanOrEqual(0)
  })

  it("keeps a legacy order without reserve pending instead of dropping it", () => {
    usePortfolio.setState({ cash: 10, orders: [{ ...limitBuy(400), id: "old", createdAt: 0 }] })
    const fills = usePortfolio.getState().tick(q(0.49))
    expect(fills).toHaveLength(0)
    expect(usePortfolio.getState().orders.map((o) => o.id)).toEqual(["old"])
  })
})
