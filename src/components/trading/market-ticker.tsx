"use client"

import { useEffect } from "react"
import { usePortfolio } from "@/lib/trading-store"
import { useQuotes } from "@/lib/quotes-store"
import { useProgress } from "@/lib/store"
import { fetchPairs } from "@/lib/market/client"
import { tradeRewards } from "@/lib/logic/trade-rewards"
import type { ChainId } from "@/lib/market/types"
import type { Fill } from "@/lib/logic/trading"

export const POLL_MS = 10_000

/** Award badges / XP after any demo fill (manual or automatic). */
export function applyRewards(newFills: Fill[]) {
  if (!newFills.length) return
  const history = usePortfolio.getState().history
  const progress = useProgress.getState()
  const r = tradeRewards(history, newFills, progress.badges)
  r.badges.forEach((b) => progress.awardBadge(b))
  if (r.xp) progress.addXp(r.xp)
}

/**
 * Polls live prices for every pair the user holds or has orders on (plus `watch`),
 * then runs the simulator: stop-loss, take-profit and limit orders.
 */
export function MarketTicker({ watch = [] }: { watch?: { chainId: ChainId; pairAddress: string }[] }) {
  const watchKey = watch.map((w) => `${w.chainId}:${w.pairAddress}`).sort().join("|")

  useEffect(() => {
    let stopped = false
    const run = async () => {
      if (stopped || document.hidden) return
      const s = usePortfolio.getState()
      const keys = new Set<string>(watchKey ? watchKey.split("|") : [])
      for (const p of s.positions) keys.add(`${p.chainId}:${p.pairAddress}`)
      for (const o of s.orders) keys.add(`${o.chainId}:${o.pairAddress}`)
      const byChain = new Map<ChainId, string[]>()
      for (const k of keys) {
        const [c, a] = k.split(":") as [ChainId, string]
        byChain.set(c, [...(byChain.get(c) ?? []), a])
      }
      let failed = false
      for (const [chain, ids] of byChain) {
        for (let i = 0; i < ids.length; i += 30) {
          const r = await fetchPairs(chain, ids.slice(i, i + 30))
          if (stopped) return
          if (r) useQuotes.getState().setPairs(r.data)
          else failed = true
        }
      }
      if (failed) useQuotes.getState().setError(true)
      const fills = usePortfolio.getState().tick(useQuotes.getState().quotes)
      if (fills.length) {
        useQuotes.getState().pushNotices(fills)
        applyRewards(fills)
      }
    }
    run()
    const id = window.setInterval(run, POLL_MS)
    const onVis = () => { if (!document.hidden) run() }
    document.addEventListener("visibilitychange", onVis)
    return () => { stopped = true; window.clearInterval(id); document.removeEventListener("visibilitychange", onVis) }
  }, [watchKey])

  return null
}
