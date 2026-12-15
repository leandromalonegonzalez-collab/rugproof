"use client"

import { useState } from "react"
import Link from "next/link"
import { Search } from "lucide-react"
import { useHydrated } from "@/hooks/use-hydrated"
import { POPULAR } from "@/lib/market/popular"
import { isAddress, isChain, type ChainId } from "@/lib/market/types"
import { usePortfolio } from "@/lib/trading-store"
import { cn } from "@/lib/utils"
import { LAST_PAIR_KEY, TokenView } from "./token-view"

interface Choice { chainId: ChainId; pairAddress: string; symbol: string }

function readLastPair(): Choice | null {
  try {
    const v = JSON.parse(localStorage.getItem(LAST_PAIR_KEY) ?? "null")
    if (v && isChain(v.chainId) && isAddress(v.pairAddress)) return { chainId: v.chainId, pairAddress: v.pairAddress, symbol: String(v.symbol ?? "") }
  } catch { /* ignore corrupt value */ }
  return null
}

/** "Graphique" tab: one chart + order ticket, with quick switching between tokens. */
export function ChartWorkspace() {
  const hydrated = useHydrated()
  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-surface" aria-busy="true" />
  return <Workspace />
}

function Workspace() {
  const positions = usePortfolio((s) => s.positions)
  const [current, setCurrent] = useState<Choice>(() => readLastPair() ?? POPULAR[0])

  const choices: Choice[] = []
  const seen = new Set<string>()
  const add = (c: Choice) => { const k = `${c.chainId}:${c.pairAddress}`; if (!seen.has(k)) { seen.add(k); choices.push(c) } }
  for (const p of positions) if (isChain(p.chainId)) add({ chainId: p.chainId, pairAddress: p.pairAddress, symbol: p.symbol })
  POPULAR.forEach(add)
  add(current)
  const held = new Set(positions.map((p) => p.pairAddress))

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Choisir un token">
        {choices.map((c) => {
          const active = c.pairAddress === current.pairAddress
          return (
            <button
              key={`${c.chainId}:${c.pairAddress}`}
              type="button"
              onClick={() => setCurrent(c)}
              aria-pressed={active}
              className={cn(
                "rounded-full border px-3 py-1 text-sm transition",
                active ? "border-gain bg-gain/10 font-semibold text-foreground" : "border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {c.symbol || "Token"}{held.has(c.pairAddress) && <span className="ml-1 text-xs text-gain" title="Position ouverte">●</span>}
            </button>
          )
        })}
        <Link href="/trading#recherche" className="inline-flex items-center gap-1 rounded-full border border-dashed border-border px-3 py-1 text-sm text-muted-foreground hover:text-foreground">
          <Search className="size-3.5" /> Autre token
        </Link>
      </div>
      <TokenView key={`${current.chainId}:${current.pairAddress}`} chainId={current.chainId} pairAddress={current.pairAddress} />
    </div>
  )
}
