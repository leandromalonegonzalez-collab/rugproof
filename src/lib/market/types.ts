/** Market data shared types. Everything is normalised to USD. */

export type ChainId = "solana" | "ethereum" | "base"
export const CHAINS: ChainId[] = ["solana", "ethereum", "base"]
export const CHAIN_LABEL: Record<ChainId, string> = { solana: "Solana", ethereum: "Ethereum", base: "Base" }

export type Timeframe = "5m" | "15m" | "1h" | "4h" | "1d"
export const TIMEFRAMES: Timeframe[] = ["5m", "15m", "1h", "4h", "1d"]

export interface TokenPair {
  chainId: ChainId
  dexId: string
  pairAddress: string
  url: string | null
  baseToken: { address: string; name: string; symbol: string }
  quoteSymbol: string
  priceUsd: number
  liquidityUsd: number | null
  volume24h: number | null
  marketCap: number | null
  fdv: number | null
  priceChange: { m5: number | null; h1: number | null; h24: number | null }
  txns24h: { buys: number; sells: number } | null
  pairCreatedAt: number | null
  imageUrl: string | null
  websites: string[]
  socials: { type: string; url: string }[]
}

export interface Candle { time: number; open: number; high: number; low: number; close: number; volume: number }

export type MarketResult<T> = { ok: true; data: T; source: string } | { ok: false; error: string }

export interface MarketDataProvider {
  readonly name: string
  search(query: string): Promise<MarketResult<TokenPair[]>>
  getPairs(chainId: ChainId, pairAddresses: string[]): Promise<MarketResult<TokenPair[]>>
  getCandles(chainId: ChainId, pairAddress: string, tf: Timeframe): Promise<MarketResult<Candle[]>>
}

export function isChain(v: string): v is ChainId {
  return (CHAINS as string[]).includes(v)
}

/** Solana/EVM-ish address sanity check, used to reject junk before calling upstream APIs. */
export function isAddress(v: string) {
  return /^[A-Za-z0-9]{32,64}$/.test(v)
}
