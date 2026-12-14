"use client"

import { useState } from "react"
import { RotateCcw, ShieldCheck, ShieldX, ShieldQuestion, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CHECKLIST, verdict, type CheckValue } from "@/lib/logic/checklist"
import { useProgress } from "@/lib/store"
import { cn } from "@/lib/utils"

const VERDICT = {
  stop: { icon: ShieldX, cls: "border-loss/50 bg-loss/10 text-loss", title: "Stop. Passe ton chemin.", text: "Au moins un signal critique est rouge. Aucun « potentiel » ne justifie ce risque." },
  wait: { icon: ShieldQuestion, cls: "border-warn/50 bg-warn/10 text-warn", title: "N'achète pas tant que tu ne sais pas.", text: "Des points restent inconnus ou douteux. Dans le doute, on s'abstient." },
  pass: { icon: ShieldCheck, cls: "border-gain/50 bg-gain/10 text-gain", title: "Pièges grossiers écartés.", text: "Ça ne garantit rien : le risque de marché reste extrême. Taille de position réduite et stop-loss obligatoires." },
  incomplete: { icon: Info, cls: "border-border bg-card text-muted-foreground", title: "Réponds à chaque point.", text: "La checklist ne vaut que si elle est complète." },
}

export function Checklist() {
  const inc = useProgress((s) => s.incChecklist)
  const [values, setValues] = useState<Record<string, CheckValue>>({})
  const [counted, setCounted] = useState(false)
  const v = verdict(values)
  const V = VERDICT[v.level]

  function set(id: string, val: CheckValue) {
    const next = { ...values, [id]: val }
    setValues(next)
    if (!counted && Object.keys(next).length === CHECKLIST.length) { inc(); setCounted(true) }
  }

  return (
    <div className="space-y-4">
      <ol className="space-y-3">
        {CHECKLIST.map((c, i) => {
          const val = values[c.id]
          return (
            <li key={c.id} className={cn("rounded-xl border bg-card p-4", val === "ko" && "border-loss/50", val === "ok" && "border-gain/40")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="font-semibold">{i + 1}. {c.label} {c.critical && <span className="ml-1 rounded bg-loss/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-loss uppercase">critique</span>}</p>
                <div className="flex gap-1" role="group" aria-label={c.label}>
                  {(["ok", "ko", "unknown"] as const).map((x) => (
                    <button key={x} type="button" aria-pressed={val === x} onClick={() => set(c.id, x)}
                      className={cn("rounded-lg border px-2.5 py-1 text-xs", val === x && x === "ok" && "border-gain bg-gain/15", val === x && x === "ko" && "border-loss bg-loss/15", val === x && x === "unknown" && "border-warn bg-warn/15")}>
                      {x === "ok" ? "✓ OK" : x === "ko" ? "✗ Rouge" : "? Je ne sais pas"}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{val === "ko" ? <span className="text-loss">{c.ko}</span> : val === "ok" ? c.ok : <><strong className="text-foreground">Où vérifier : </strong>{c.how}</>}</p>
            </li>
          )
        })}
      </ol>
      <div className={cn("sticky bottom-20 flex items-start gap-3 rounded-xl border p-4 md:bottom-4", V.cls)} role="status" aria-live="polite" data-testid="checklist-verdict">
        <V.icon className="mt-0.5 size-6 shrink-0" aria-hidden />
        <div className="flex-1">
          <p className="font-bold">{V.title}</p>
          <p className="text-sm text-foreground/80">{V.text} <span className="text-muted-foreground">({v.answered}/{CHECKLIST.length} points)</span></p>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => { setValues({}); setCounted(false) }} aria-label="Réinitialiser"><RotateCcw /></Button>
      </div>
    </div>
  )
}
