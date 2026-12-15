import { TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"

export const RISK_WARNING =
  "Les memecoins sont extrêmement volatils. La majorité des traders perdent de l'argent. Contenu éducatif, pas un conseil en investissement."

export function RiskBanner({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div
      role="note"
      aria-label="Avertissement sur les risques"
      data-testid="risk-banner"
      className={cn(
        "flex items-start gap-2 rounded-lg border border-warn/40 bg-warn/10 px-3 py-2 text-warn",
        compact ? "text-xs" : "text-sm",
        className
      )}
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{RISK_WARNING}</p>
    </div>
  )
}

export function FictiveMoneyBanner({ className }: { className?: string }) {
  return (
    <div
      role="note"
      data-testid="fictive-banner"
      className={cn("sticky top-0 z-40 w-full bg-violet-strong py-1 text-center text-xs font-bold tracking-[0.2em] text-white uppercase", className)}
    >
      Argent fictif · Compte démo · Aucune transaction réelle
    </div>
  )
}
