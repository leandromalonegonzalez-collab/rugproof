"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePortfolio } from "@/lib/trading-store"
import { useQuotes } from "@/lib/quotes-store"
import { quoteKey } from "@/lib/trading-store"
import { unrealizedPnl, type Position } from "@/lib/logic/trading"
import { pairHref } from "@/lib/market/client"
import { cn, fmtPct, fmtPrice, fmtUsd } from "@/lib/utils"

function ExitEditor({ p, onDone }: { p: Position; onDone: () => void }) {
  const updateExits = usePortfolio((s) => s.updateExits)
  const [sl, setSl] = useState(p.stopLoss ? String(p.stopLoss) : "")
  const [tp, setTp] = useState(p.takeProfit ? String(p.takeProfit) : "")
  const [err, setErr] = useState("")
  const save = () => {
    const s = sl ? Number(sl.replace(",", ".")) : null
    const t = tp ? Number(tp.replace(",", ".")) : null
    if ((s != null && !(s > 0)) || (t != null && !(t > 0))) return setErr("Prix invalide.")
    if (s != null && t != null && s >= t) return setErr("Le stop doit être sous le take-profit.")
    updateExits(p.id, s, t)
    onDone()
  }
  return (
    <div className="mt-2 grid gap-2 rounded-lg bg-surface-2 p-2 sm:grid-cols-[1fr_1fr_auto]">
      <Input aria-label="Nouveau stop-loss (prix)" placeholder="Stop-loss ($)" value={sl} onChange={(e) => setSl(e.target.value)} />
      <Input aria-label="Nouveau take-profit (prix)" placeholder="Take-profit ($)" value={tp} onChange={(e) => setTp(e.target.value)} />
      <Button size="sm" onClick={save}>OK</Button>
      {err && <p className="text-xs text-loss sm:col-span-3">{err}</p>}
    </div>
  )
}

export function PositionsPanel({ pairAddress }: { pairAddress?: string }) {
  const positions = usePortfolio((s) => s.positions).filter((p) => !pairAddress || p.pairAddress === pairAddress)
  const orders = usePortfolio((s) => s.orders).filter((o) => !pairAddress || o.pairAddress === pairAddress)
  const sell = usePortfolio((s) => s.sell)
  const cancelOrder = usePortfolio((s) => s.cancelOrder)
  const quotes = useQuotes((s) => s.quotes)
  const pushNotices = useQuotes((s) => s.pushNotices)
  const [editing, setEditing] = useState<string | null>(null)
  const [error, setError] = useState("")

  const doSell = (p: Position, share: number) => {
    const q = quotes[quoteKey(p.chainId, p.pairAddress)]
    if (!q) return setError("Prix en direct pas encore chargé, réessaie dans quelques secondes.")
    const r = sell(p.id, q, p.qty * share)
    if (!r.ok) return setError(r.error ?? "Vente refusée.")
    setError("")
    if (r.fill) pushNotices([r.fill])
  }

  return (
    <section className="space-y-3" aria-labelledby="positions-title">
      <h2 id="positions-title" className="font-display text-lg font-bold">Positions ouvertes</h2>
      {!positions.length && <p className="text-sm text-muted-foreground">Aucune position. Rester en cash est aussi une décision.</p>}
      {error && <p role="alert" className="text-sm text-loss">{error}</p>}
      <ul className="space-y-2">
        {positions.map((p) => {
          const q = quotes[quoteKey(p.chainId, p.pairAddress)]
          const price = q?.price ?? p.entryPrice
          const u = unrealizedPnl(p, price)
          return (
            <li key={p.id} className="rounded-xl border border-border bg-surface p-3" data-testid="position">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Link href={pairHref(p)} className="font-semibold hover:underline">{p.symbol}</Link>
                  <p className="text-xs text-muted-foreground">Entrée {fmtPrice(p.entryPrice)} · actuel {q ? fmtPrice(price) : "…"}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{fmtUsd(u.value)}</p>
                  <p className={cn("text-xs font-semibold", u.pnl >= 0 ? "text-gain" : "text-loss")}>{fmtUsd(u.pnl)} ({fmtPct(u.pct)})</p>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className={cn("rounded-md px-2 py-0.5", p.stopLoss ? "bg-loss/15 text-loss" : "bg-warn/15 text-warn")}>{p.stopLoss ? `SL ${fmtPrice(p.stopLoss)}` : "Pas de stop-loss !"}</span>
                {p.takeProfit && <span className="rounded-md bg-gain/15 px-2 py-0.5 text-gain">TP {fmtPrice(p.takeProfit)}</span>}
                <span className="ml-auto flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setEditing(editing === p.id ? null : p.id)}>SL/TP</Button>
                  <Button size="sm" variant="outline" onClick={() => doSell(p, 0.5)}>Vendre 50 %</Button>
                  <Button size="sm" variant="destructive" onClick={() => doSell(p, 1)} data-testid="sell-all">Tout vendre</Button>
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Raison : « {p.reason} »</p>
              {editing === p.id && <ExitEditor p={p} onDone={() => setEditing(null)} />}
            </li>
          )
        })}
      </ul>
      {orders.length > 0 && (
        <>
          <h3 className="pt-2 font-semibold">Ordres en attente</h3>
          <ul className="space-y-2">
            {orders.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface p-3 text-sm">
                <span>Achat limite {o.symbol} · {fmtUsd(o.usdAmount ?? 0)} à {fmtPrice(o.triggerPrice)}</span>
                <Button size="sm" variant="ghost" onClick={() => cancelOrder(o.id)}>Annuler</Button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
