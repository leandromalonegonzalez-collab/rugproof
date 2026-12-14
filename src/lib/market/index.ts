import type { MarketDataProvider } from "./types"
import { liveProvider } from "./live"
import { mockProvider } from "./mock"

/**
 * Pick the market data provider. Swap in another implementation (e.g. Birdeye) here:
 * routes and UI only depend on the MarketDataProvider interface.
 */
export function getMarketProvider(): MarketDataProvider {
  return process.env.MARKET_PROVIDER === "mock" ? mockProvider : liveProvider
}
