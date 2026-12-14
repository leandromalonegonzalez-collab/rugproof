"use client"

import { usePortfolio } from "@/lib/trading-store"
import { computeStats } from "@/lib/logic/trading"
import { cn, fmtUsd } from "@/lib/utils"

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return <div className="grid h-20 place-items-center text-xs text-muted-foreground">La courbe apparaît après quelques minutes de suivi.</div>
  const min = Math.min(...values), max = Math.max(...values)
  const span = max - min || 1
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 300},${78 - ((v - min) / span) * 74}`).join(" ")
  const up = values[values.length - 1] >= values[0]
  return (
    <svg viewBox="0 0 300 80" className="h-20 w-full" role="img" aria-label="Courbe de capital du compte démo">
      <polyline points={pts} fill="none" stroke={up ? "#22E58B" : "#FF4D6D"} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function StatsPanel() {
  const history = usePortfolio((s) => s.history)
  const curve = usePortfolio((s) => s.equityCurve)
  const st = computeStats(history, curve)
  const items = [
    { label: "Trades clôturés", value: String(st.trades) },
    { label: "Taux de réussite", value: st.trades ? `${Math.round(st.winrate * 100)} %` : "—" },
    { label: "PnL réalisé", value: fmtUsd(st.totalPnl), tone: st.totalPnl >= 0 ? "gain" : "loss" },
    { label: "Espérance / trade", value: st.trades ? fmtUsd(st.expectancy) : "—", tone: st.expectancy >= 0 ? "gain" : "loss" },
    { label: "Drawdown max", value: `${st.maxDrawdownPct.toFixed(1).replace(".", ",")} %`, tone: st.maxDrawdownPct > 20 ? "loss" : undefined },
    { label: "Entrées avec stop", value: history.some((f) => f.side === "buy") ? `${Math.round(st.withStopLossPct)} %` : "—", tone: st.withStopLossPct >= 90 ? "gain" : "warn" },
  ]
  return (
    <section className="space-y-3 rounded-2xl border border-border bg-surface p-4" aria-labelledby="stats-title" data-testid="stats">
      <h2 id="stats-title" className="font-display text-lg font-bold">Tes statistiques</h2>
      <Sparkline values={curve.map((p) => p.v)} />
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((i) => (
          <div key={i.label} className="rounded-lg bg-surface-2 p-2">
            <dt className="text-xs text-muted-foreground">{i.label}</dt>
            <dd className={cn("font-semibold", i.tone === "gain" && "text-gain", i.tone === "loss" && "text-loss", i.tone === "warn" && "text-warn")}>{i.value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">Ce qui compte ici : le drawdown et le % d&apos;entrées avec stop. Un bon winrate avec un drawdown de 50 % reste une mauvaise gestion.</p>
    </section>
  )
}
