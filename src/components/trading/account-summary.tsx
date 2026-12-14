"use client"

import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { usePortfolio, equityOf } from "@/lib/trading-store"
import { useQuotes } from "@/lib/quotes-store"
import { cn, fmtPct, fmtUsd } from "@/lib/utils"

export function AccountSummary() {
  const s = usePortfolio()
  const quotes = useQuotes((q) => q.quotes)
  const error = useQuotes((q) => q.error)
  const equity = equityOf(s, quotes)
  const pnl = equity - s.startBalance
  const invested = equity - s.cash
  return (
    <section className="rounded-2xl border border-border bg-surface p-4" aria-label="Compte démo" data-testid="account-summary">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-wider text-muted-foreground uppercase">Capital fictif</p>
          <p className="font-display text-3xl font-bold" data-testid="equity">{fmtUsd(equity)}</p>
          <p className={cn("text-sm font-semibold", pnl >= 0 ? "text-gain" : "text-loss")}>
            {fmtUsd(pnl)} ({fmtPct(pnl / s.startBalance * 100)}) depuis le départ
          </p>
        </div>
        <dl className="flex gap-6 text-sm">
          <div><dt className="text-muted-foreground">Cash</dt><dd className="font-semibold" data-testid="cash">{fmtUsd(s.cash)}</dd></div>
          <div><dt className="text-muted-foreground">En positions</dt><dd className="font-semibold">{fmtUsd(invested)}</dd></div>
          <div><dt className="text-muted-foreground">Réinitialisations</dt><dd className="font-semibold">{s.resets}</dd></div>
        </dl>
        <Dialog>
          <DialogTrigger asChild><Button variant="outline" size="sm"><RotateCcw /> Réinitialiser</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Repartir à 1 000 $ fictifs ?</DialogTitle>
              <DialogDescription>Positions, ordres, historique et journal seront effacés. Avant de recommencer, relis ton journal : qu&apos;est-ce qui t&apos;a fait perdre ?</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild><Button variant="ghost">Annuler</Button></DialogClose>
              <DialogClose asChild><Button variant="destructive" onClick={() => s.reset()}>Réinitialiser</Button></DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {error && <p className="mt-3 text-xs text-warn">Prix en direct momentanément indisponibles : la valeur affichée utilise les derniers prix connus.</p>}
    </section>
  )
}
