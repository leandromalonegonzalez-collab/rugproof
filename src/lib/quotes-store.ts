"use client"

import { create } from "zustand"
import type { TokenPair } from "@/lib/market/types"
import type { Fill } from "@/lib/logic/trading"
import { quoteKey, type Quote } from "@/lib/trading-store"

/** Live (non-persisted) market state shared by the trading screens. */
interface QuotesState {
  pairs: Record<string, TokenPair>
  quotes: Record<string, Quote>
  updatedAt: number | null
  error: boolean
  notices: { id: string; fill: Fill }[]
  setPairs: (pairs: TokenPair[]) => void
  setError: (e: boolean) => void
  pushNotices: (fills: Fill[]) => void
  dismiss: (id: string) => void
}

export const useQuotes = create<QuotesState>()((set, get) => ({
  pairs: {},
  quotes: {},
  updatedAt: null,
  error: false,
  notices: [],
  setPairs: (list) => {
    const pairs = { ...get().pairs }
    const quotes = { ...get().quotes }
    for (const p of list) {
      const k = quoteKey(p.chainId, p.pairAddress)
      pairs[k] = p
      quotes[k] = { price: p.priceUsd, liquidityUsd: p.liquidityUsd }
    }
    set({ pairs, quotes, updatedAt: Date.now(), error: false })
  },
  setError: (error) => set({ error }),
  pushNotices: (fills) => set({ notices: [...get().notices, ...fills.map((fill) => ({ id: fill.id, fill }))].slice(-4) }),
  dismiss: (id) => set({ notices: get().notices.filter((n) => n.id !== id) }),
}))
