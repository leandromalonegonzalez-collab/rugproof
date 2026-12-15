"use client"

import { useState } from "react"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { usePortfolio } from "@/lib/trading-store"
import type { Fill } from "@/lib/logic/trading"
import { cn, fmtPrice, fmtUsd } from "@/lib/utils"

const TRIGGER = { market: "marché", limit: "limite", "stop-loss": "stop-loss", "take-profit": "take-profit" } as const

function Lesson({ fill }: { fill: Fill }) {
  const saved = usePortfolio((s) => s.lessons[fill.id] ?? "")
  const setLesson = usePortfolio((s) => s.setLesson)
  const [text, setText] = useState(saved)
  const [open, setOpen] = useState(false)
  if (!open) return (
    <button onClick={() => setOpen(true)} className="text-xs text-violet-soft hover:underline">
      {saved ? `Leçon : « ${saved} »` : "Ajouter ce que tu retiens de ce trade"}
    </button>
  )
  return (
    <div className="mt-1 space-y-1">
      <Textarea aria-label="Leçon du trade" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex. : je suis entré par FOMO après +40 %, j'aurais dû attendre un repli." />
      <Button size="sm" onClick={() => { setLesson(fill.id, text.trim()); setOpen(false) }}>Enregistrer</Button>
    </div>
  )
}

export function TradeJournal({ limit = 50 }: { limit?: number }) {
  const history = usePortfolio((s) => s.history).slice(0, limit)
  return (
    <section className="space-y-3" aria-labelledby="journal-title">
      <h2 id="journal-title" className="font-display text-lg font-bold">Journal de trades</h2>
      {!history.length && <p className="text-sm text-muted-foreground">Ton journal est vide. Chaque achat t&apos;obligera à écrire pourquoi tu entres : c&apos;est l&apos;habitude n°1 des traders qui durent.</p>}
      <ol className="space-y-2">
        {history.map((f) => (
          <li key={f.id} className="rounded-xl border border-border bg-surface p-3 text-sm" data-testid="journal-entry">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">
                <span className={f.side === "buy" ? "text-gain" : "text-loss"}>{f.side === "buy" ? "Achat" : "Vente"}</span> {f.symbol}
                <span className="ml-2 text-xs font-normal text-muted-foreground">{TRIGGER[f.trigger]} · {new Date(f.at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</span>
              </span>
              <span>
                {fmtUsd(f.usd)} à {fmtPrice(f.price)}
                {f.realizedPnl != null && <span className={cn("ml-2 font-semibold", f.realizedPnl >= 0 ? "text-gain" : "text-loss")}>{fmtUsd(f.realizedPnl)}</span>}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Frais {fmtUsd(f.feeUsd)} · slippage {f.slippagePct.toFixed(2).replace(".", ",")} % · {f.hadStopLoss ? "avec stop-loss" : "sans stop-loss"}</p>
            {f.side === "buy" ? <p className="mt-1 text-xs">Raison : « {f.reason} »</p> : <Lesson fill={f} />}
          </li>
        ))}
      </ol>
    </section>
  )
}
