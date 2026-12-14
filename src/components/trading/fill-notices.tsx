"use client"

import { useEffect } from "react"
import { X } from "lucide-react"
import { useQuotes } from "@/lib/quotes-store"
import { cn, fmtUsd } from "@/lib/utils"

const LABEL = { market: "Ordre au marché", limit: "Ordre limite exécuté", "stop-loss": "Stop-loss déclenché", "take-profit": "Take-profit atteint" } as const

export function FillNotices() {
  const notices = useQuotes((s) => s.notices)
  const dismiss = useQuotes((s) => s.dismiss)
  useEffect(() => {
    if (!notices.length) return
    const t = window.setTimeout(() => dismiss(notices[0].id), 8000)
    return () => window.clearTimeout(t)
  }, [notices, dismiss])
  if (!notices.length) return null
  return (
    <div className="fixed right-4 bottom-24 z-50 flex w-80 flex-col gap-2 md:bottom-6" role="status" aria-live="polite">
      {notices.map(({ id, fill }) => (
        <div key={id} className={cn("rounded-xl border bg-surface p-3 text-sm shadow-lg", fill.trigger === "stop-loss" ? "border-loss/50" : "border-gain/50")}>
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold">{LABEL[fill.trigger]} · {fill.symbol}</p>
            <button onClick={() => dismiss(id)} aria-label="Fermer" className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
          </div>
          <p className="text-muted-foreground">
            {fill.side === "buy" ? "Achat" : "Vente"} de {fmtUsd(fill.usd)}
            {fill.realizedPnl != null && <> · résultat <span className={fill.realizedPnl >= 0 ? "text-gain" : "text-loss"}>{fmtUsd(fill.realizedPnl)}</span></>}
          </p>
          {fill.trigger === "stop-loss" && <p className="mt-1 text-xs text-muted-foreground">Ton stop a fait son travail : perte limitée, capital préservé.</p>}
        </div>
      ))}
    </div>
  )
}
