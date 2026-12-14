"use client"

import { useHydrated } from "@/hooks/use-hydrated"
import { POPULAR } from "@/lib/market/popular"
import { MarketTicker } from "./market-ticker"
import { AccountSummary } from "./account-summary"
import { TokenSearch } from "./token-search"
import { PositionsPanel } from "./positions-panel"
import { StatsPanel } from "./stats-panel"
import { TradeJournal } from "./journal"
import { FillNotices } from "./fill-notices"

const WATCH = POPULAR.map((p) => ({ chainId: p.chainId, pairAddress: p.pairAddress }))

export function TradingHome() {
  const hydrated = useHydrated()
  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-surface" aria-busy="true" />
  return (
    <div className="space-y-6">
      <MarketTicker watch={WATCH} />
      <FillNotices />
      <AccountSummary />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6"><PositionsPanel /><StatsPanel /></div>
        <TokenSearch />
      </div>
      <TradeJournal />
    </div>
  )
}
