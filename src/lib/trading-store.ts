"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  executeBuy, executeSell, feeFor, orderTriggered, triggeredExit, uid,
  type Fill, type MarketRef, type PendingOrder, type Position,
} from "@/lib/logic/trading"

export const START_BALANCE = 1000

export interface PortfolioState {
  startBalance: number
  cash: number
  positions: Position[]
  orders: PendingOrder[]
  history: Fill[]
  equityCurve: { t: number; v: number }[]
  resets: number
  /** Post-trade lessons written by the user, keyed by sell fill id. */
  lessons: Record<string, string>
  updatedAt: number
}

export interface Quote { price: number; liquidityUsd: number | null }

interface Actions {
  buy: (a: { market: MarketRef; quote: Quote; usd: number; stopLoss: number | null; takeProfit: number | null; reason: string }) => { ok: boolean; error?: string; fill?: Fill }
  sell: (positionId: string, quote: Quote, qty?: number) => { ok: boolean; error?: string; fill?: Fill }
  placeLimit: (o: Omit<PendingOrder, "id" | "createdAt" | "reservedUsd">) => { ok: boolean; error?: string }
  cancelOrder: (id: string) => void
  updateExits: (positionId: string, stopLoss: number | null, takeProfit: number | null) => void
  /** Apply live prices: run stop-loss / take-profit / limit orders, record equity. Returns fills that happened. */
  tick: (quotes: Record<string, Quote>) => Fill[]
  setLesson: (fillId: string, text: string) => void
  reset: () => void
  hydrateFromRemote: (s: Partial<PortfolioState>) => void
}

const initial = (): PortfolioState => ({
  startBalance: START_BALANCE, cash: START_BALANCE, positions: [], orders: [], history: [],
  equityCurve: [{ t: Date.now(), v: START_BALANCE }], resets: 0, lessons: {}, updatedAt: 0,
})

export const quoteKey = (chainId: string, pairAddress: string) => `${chainId}:${pairAddress}`

/** Cash set aside for a pending limit buy (amount + fees), so the order can always fill. Legacy orders reserved nothing. */
export const reservedFor = (o: PendingOrder) => (o.kind === "limit-buy" ? o.reservedUsd ?? 0 : 0)

export function equityOf(s: Pick<PortfolioState, "cash" | "positions"> & { orders?: PendingOrder[] }, quotes: Record<string, Quote>) {
  const reserved = (s.orders ?? []).reduce((sum, o) => sum + reservedFor(o), 0)
  return s.cash + reserved + s.positions.reduce((sum, p) => {
    const q = quotes[quoteKey(p.chainId, p.pairAddress)]
    return sum + p.qty * (q?.price ?? p.entryPrice)
  }, 0)
}

export const usePortfolio = create<PortfolioState & Actions>()(
  persist(
    (set, get) => ({
      ...initial(),
      buy: ({ market, quote, usd, stopLoss, takeProfit, reason }) => {
        const s = get()
        const r = executeBuy({ market, marketPrice: quote.price, usd, cash: s.cash, liquidityUsd: quote.liquidityUsd, stopLoss, takeProfit, reason })
        if (!r.ok) return { ok: false, error: r.error }
        set({ cash: s.cash - r.fill.usd, positions: [...s.positions, r.position], history: [r.fill, ...s.history].slice(0, 500), updatedAt: Date.now() })
        return { ok: true, fill: r.fill }
      },
      sell: (positionId, quote, qty) => {
        const s = get()
        const p = s.positions.find((x) => x.id === positionId)
        if (!p) return { ok: false, error: "Position introuvable." }
        const r = executeSell({ position: p, marketPrice: quote.price, qty, liquidityUsd: quote.liquidityUsd })
        if (!r.ok) return { ok: false, error: r.error }
        set({
          cash: s.cash + r.fill.usd,
          positions: r.remaining ? s.positions.map((x) => (x.id === p.id ? r.remaining! : x)) : s.positions.filter((x) => x.id !== p.id),
          history: [r.fill, ...s.history].slice(0, 500),
          updatedAt: Date.now(),
        })
        return { ok: true, fill: r.fill }
      },
      placeLimit: (o) => {
        const s = get()
        // A limit buy locks its amount + fees, like a real broker: it can no longer vanish for lack of cash.
        const reservedUsd = o.kind === "limit-buy" ? (o.usdAmount ?? 0) + feeFor(o.usdAmount ?? 0) : 0
        if (reservedUsd > s.cash + 1e-9) return { ok: false, error: "Solde démo insuffisant (frais inclus)." }
        set({
          cash: s.cash - reservedUsd,
          orders: [...s.orders, { ...o, ...(reservedUsd ? { reservedUsd } : {}), id: uid("ord"), createdAt: Date.now() }],
          updatedAt: Date.now(),
        })
        return { ok: true }
      },
      cancelOrder: (id) => {
        const s = get()
        const o = s.orders.find((x) => x.id === id)
        if (!o) return
        set({ cash: s.cash + reservedFor(o), orders: s.orders.filter((x) => x.id !== id), updatedAt: Date.now() })
      },
      updateExits: (positionId, stopLoss, takeProfit) =>
        set({ positions: get().positions.map((p) => (p.id === positionId ? { ...p, stopLoss, takeProfit } : p)), updatedAt: Date.now() }),
      tick: (quotes) => {
        const fills: Fill[] = []
        const { orders } = get()
        let { cash, positions } = get()
        // 1. automatic exits
        for (const p of [...positions]) {
          const q = quotes[quoteKey(p.chainId, p.pairAddress)]
          if (!q) continue
          const trig = triggeredExit(p, q.price)
          if (!trig) continue
          const r = executeSell({ position: p, marketPrice: q.price, liquidityUsd: q.liquidityUsd, trigger: trig })
          if (!r.ok) continue
          cash += r.fill.usd
          positions = positions.filter((x) => x.id !== p.id)
          fills.push(r.fill)
        }
        // 2. pending limit orders
        const remaining: PendingOrder[] = []
        for (const o of orders) {
          const q = quotes[quoteKey(o.chainId, o.pairAddress)]
          if (!q || !orderTriggered(o, q.price)) { remaining.push(o); continue }
          if (o.kind === "limit-buy") {
            const available = cash + reservedFor(o)
            const r = executeBuy({ market: o, marketPrice: q.price, usd: o.usdAmount ?? 0, cash: available, liquidityUsd: q.liquidityUsd, stopLoss: o.stopLoss != null && o.stopLoss < q.price ? o.stopLoss : null, takeProfit: o.takeProfit != null && o.takeProfit > q.price ? o.takeProfit : null, reason: o.reason, trigger: "limit" })
            if (!r.ok) { remaining.push(o); continue } // not fillable now (e.g. legacy order without reserve): keep it, never drop silently
            cash = available - r.fill.usd
            positions = [...positions, r.position]
            fills.push(r.fill)
          } else {
            const p = positions.find((x) => x.id === o.positionId)
            if (!p) continue
            const r = executeSell({ position: p, marketPrice: q.price, qty: o.qty, liquidityUsd: q.liquidityUsd, trigger: "limit" })
            if (!r.ok) continue
            cash += r.fill.usd
            positions = r.remaining ? positions.map((x) => (x.id === p.id ? r.remaining! : x)) : positions.filter((x) => x.id !== p.id)
            fills.push(r.fill)
          }
        }
        const s = get()
        const equity = equityOf({ cash, positions, orders: remaining }, quotes)
        const last = s.equityCurve[s.equityCurve.length - 1]
        const now = Date.now()
        const curve = !last || now - last.t > 60_000 || fills.length ? [...s.equityCurve, { t: now, v: equity }].slice(-2000) : s.equityCurve
        if (fills.length || curve !== s.equityCurve)
          set({ cash, positions, orders: remaining, history: [...fills.reverse(), ...s.history].slice(0, 500), equityCurve: curve, updatedAt: Date.now() })
        return fills
      },
      setLesson: (fillId, text) => set({ lessons: { ...get().lessons, [fillId]: text.slice(0, 500) }, updatedAt: Date.now() }),
      reset: () => set({ ...initial(), resets: get().resets + 1, updatedAt: Date.now() }),
      hydrateFromRemote: (s) => set({ ...s }),
    }),
    {
      name: "rugproof-portfolio",
      version: 2,
      migrate: (state) => ({ lessons: {}, ...(state as object) }) as PortfolioState & Actions,
    }
  )
)
