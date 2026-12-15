"use client"

import { useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react"
import { useHydrated } from "@/hooks/use-hydrated"
import { useQuotes } from "@/lib/quotes-store"
import { usePortfolio, quoteKey } from "@/lib/trading-store"
import { CHAIN_LABEL, type ChainId } from "@/lib/market/types"
import { cn, fmtCompact, fmtPct, fmtPrice } from "@/lib/utils"
import { MarketTicker } from "./market-ticker"
import { PriceChart, type ChartLine } from "./price-chart"
import { OrderTicket } from "./order-ticket"
import { PositionsPanel } from "./positions-panel"
import { PairBadges } from "./pair-badges"
import { FillNotices } from "./fill-notices"

/** localStorage key of the last token viewed, reopened by the "Graphique" tab. */
export const LAST_PAIR_KEY = "rugproof-last-pair"

function age(ms: number | null) {
  if (!ms) return "—"
  const h = (Date.now() - ms) / 3_600_000
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} min`
  if (h < 48) return `${Math.round(h)} h`
  return `${Math.round(h / 24)} j`
}

export function TokenView({ chainId, pairAddress }: { chainId: ChainId; pairAddress: string }) {
  const hydrated = useHydrated()
  const key = quoteKey(chainId, pairAddress)
  const pair = useQuotes((s) => s.pairs[key])
  const updatedAt = useQuotes((s) => s.updatedAt)
  const error = useQuotes((s) => s.error)
  const positions = usePortfolio((s) => s.positions)
  const orders = usePortfolio((s) => s.orders)
  const symbol = pair?.baseToken.symbol
  useEffect(() => {
    if (!symbol) return
    try { localStorage.setItem(LAST_PAIR_KEY, JSON.stringify({ chainId, pairAddress, symbol })) } catch { /* storage unavailable */ }
  }, [chainId, pairAddress, symbol])

  const lines: ChartLine[] = []
  for (const p of positions.filter((x) => x.pairAddress === pairAddress)) {
    lines.push({ price: p.entryPrice, label: "Entrée", kind: "entry" })
    if (p.stopLoss) lines.push({ price: p.stopLoss, label: "SL", kind: "sl" })
    if (p.takeProfit) lines.push({ price: p.takeProfit, label: "TP", kind: "tp" })
  }
  for (const o of orders.filter((x) => x.pairAddress === pairAddress)) lines.push({ price: o.triggerPrice, label: "Limite", kind: "limit" })

  const watch = [{ chainId, pairAddress }]

  return (
    <div className="space-y-5">
      <MarketTicker watch={watch} />
      <FillNotices />
      <Link href="/trading" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Compte démo</Link>

      {!pair ? (
        updatedAt || error ? (
          <div className="rounded-2xl border border-border bg-surface p-6 text-sm">
            <p className="font-semibold">Paire introuvable ou données indisponibles.</p>
            <p className="text-muted-foreground">Vérifie l&apos;adresse, ou reviens dans un instant si l&apos;API de marché est saturée.</p>
          </div>
        ) : (
          <div className="h-40 animate-pulse rounded-2xl bg-surface" aria-busy="true" />
        )
      ) : (
        <>
          <header className="flex flex-wrap items-end justify-between gap-4" data-testid="token-header">
            <div>
              <h1 className="font-display text-3xl font-bold">{pair.baseToken.symbol} <span className="text-base font-normal text-muted-foreground">{pair.baseToken.name} · {CHAIN_LABEL[pair.chainId]}</span></h1>
              <p className="font-display text-2xl" data-testid="live-price">{fmtPrice(pair.priceUsd)}</p>
              <div className="flex flex-wrap gap-3 text-sm">
                {(["m5", "h1", "h24"] as const).map((k) => {
                  const v = pair.priceChange[k]
                  return <span key={k} className={cn(v == null ? "text-muted-foreground" : v >= 0 ? "text-gain" : "text-loss")}>{k === "m5" ? "5 min" : k === "h1" ? "1 h" : "24 h"} {v == null ? "—" : fmtPct(v, 1)}</span>
                })}
              </div>
            </div>
            <dl className="grid grid-cols-3 gap-x-6 gap-y-1 text-sm sm:grid-cols-5">
              <div><dt className="text-xs text-muted-foreground">Liquidité</dt><dd className="font-semibold">{fmtCompact(pair.liquidityUsd)} $</dd></div>
              <div><dt className="text-xs text-muted-foreground">Market cap</dt><dd className="font-semibold">{fmtCompact(pair.marketCap ?? pair.fdv)} $</dd></div>
              <div><dt className="text-xs text-muted-foreground">Volume 24 h</dt><dd className="font-semibold">{fmtCompact(pair.volume24h)} $</dd></div>
              <div><dt className="text-xs text-muted-foreground">Âge du pool</dt><dd className="font-semibold">{age(pair.pairCreatedAt)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Achats / ventes 24 h</dt><dd className="font-semibold">{pair.txns24h ? `${fmtCompact(pair.txns24h.buys)} / ${fmtCompact(pair.txns24h.sells)}` : "—"}</dd></div>
            </dl>
          </header>
          <PairBadges pair={pair} />

          <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
            <div className="min-w-0 space-y-5">
              <PriceChart chainId={chainId} pairAddress={pairAddress} livePrice={hydrated ? pair.priceUsd : null} lines={lines} />
              <PositionsPanel pairAddress={pairAddress} />
            </div>
            <div className="space-y-4">
              <OrderTicket pair={pair} />
              <aside className="space-y-2 rounded-2xl border border-border bg-surface p-4 text-sm">
                <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-4 text-gain" /> Avant d&apos;acheter en vrai</p>
                <p className="text-muted-foreground">Les données ci-dessus ne disent rien sur la mint authority, la freeze authority, le verrouillage de la liquidité ou la répartition des holders. Vérifie-les avec la checklist.</p>
                <Link href="/anti-arnaques" className="font-semibold text-violet-soft hover:underline">Ouvrir la checklist anti-rug →</Link>
                <p className="break-all text-xs text-muted-foreground">Contrat : {pair.baseToken.address}</p>
                {pair.url && <a href={pair.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">Voir la paire sur DexScreener <ExternalLink className="size-3" /></a>}
              </aside>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
