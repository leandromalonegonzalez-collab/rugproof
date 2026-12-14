"use client"

import type { Candle, ChainId, Timeframe, TokenPair } from "./types"

async function get<T>(url: string): Promise<{ data: T; source: string } | null> {
  try {
    const res = await fetch(url, { cache: "no-store" })
    const json = await res.json()
    return json?.ok ? { data: json.data as T, source: String(json.source ?? "") } : null
  } catch {
    return null
  }
}

export const fetchPairs = (chain: ChainId, ids: string[]) =>
  get<TokenPair[]>(`/api/market/pairs?chain=${chain}&ids=${ids.map(encodeURIComponent).join(",")}`)

export const fetchCandles = (chain: ChainId, pair: string, tf: Timeframe) =>
  get<Candle[]>(`/api/market/candles?chain=${chain}&pair=${encodeURIComponent(pair)}&tf=${tf}`)

export const searchPairs = (q: string) => get<TokenPair[]>(`/api/market/search?q=${encodeURIComponent(q)}`)

export const pairHref = (p: { chainId: string; pairAddress: string }) => `/trading/${p.chainId}/${p.pairAddress}`
