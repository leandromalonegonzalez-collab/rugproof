"use client"

import Link from "next/link"
import { RotateCcw, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"

export function GameResult({ score, max, title, children, onReplay }: { score: number; max: number; title?: string; children?: React.ReactNode; onReplay: () => void }) {
  const pct = max ? score / max : 0
  return (
    <div className="space-y-4 rounded-2xl border border-violet/50 bg-violet/10 p-6 text-center" data-testid="game-result">
      <Trophy className="mx-auto size-10 text-violet-soft" />
      <p className="text-sm text-muted-foreground">{title ?? "Score final"}</p>
      <p className="font-display text-4xl font-bold">{score} <span className="text-xl text-muted-foreground">/ {max}</span></p>
      <p className="text-sm">{pct >= 0.8 ? "Excellent réflexe de gestion du risque." : pct >= 0.5 ? "Correct. Relis les explications pour gagner en régularité." : "Pas grave : c'est ici qu'on apprend, pas avec de l'argent réel."}</p>
      {children}
      <div className="flex justify-center gap-2">
        <Button onClick={onReplay}><RotateCcw /> Rejouer</Button>
        <Button asChild variant="outline"><Link href="/jeux">Autres jeux</Link></Button>
      </div>
    </div>
  )
}
