"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { rng, shuffle } from "@/lib/logic/exam"
import { SCAM_SCENARIOS, type ScamScenario } from "@/content/scam-scenarios"
import { findTerm } from "@/content/glossary"
import { useProgress } from "@/lib/store"
import { cn } from "@/lib/utils"
import { GameResult } from "./game-result"

const N = 10

export function ScamGame() {
  const recordGame = useProgress((s) => s.recordGame)
  const [deck, setDeck] = useState<ScamScenario[] | null>(null)
  const [i, setI] = useState(0)
  const [answer, setAnswer] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)

  const start = () => { setDeck(shuffle(SCAM_SCENARIOS, rng(Date.now())).slice(0, N)); setI(0); setAnswer(null); setScore(0) }

  if (!deck) {
    return (
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <p>{N} situations réelles du monde crypto : DM, airdrops, pages de tokens, promesses d&apos;influenceurs. À toi de dire si c&apos;est une <strong>arnaque</strong> ou pas.</p>
        <Button onClick={start} data-testid="start-game">Commencer</Button>
      </div>
    )
  }
  if (i >= N) return <GameResult score={score} max={N} onReplay={start} title="Bonnes réponses" />

  const s = deck[i]
  const term = s.term ? findTerm(s.term) : undefined
  const choose = (isScam: boolean) => {
    if (answer !== null) return
    setAnswer(isScam)
    if (isScam === s.scam) setScore((x) => x + 1)
  }
  const next = () => {
    if (i + 1 >= N) recordGame("scam-ou-pas", score, N)
    setI(i + 1); setAnswer(null)
  }
  const right = answer !== null && answer === s.scam

  return (
    <div className="space-y-4">
      <p className="text-sm">Situation <strong>{i + 1}</strong> / {N} · {score} juste(s)</p>
      <article className="space-y-3 rounded-2xl border border-border bg-surface p-5" data-testid="scenario">
        <p className="text-xs tracking-wider text-muted-foreground uppercase">{s.source}</p>
        <p className="text-lg">{s.text}</p>
      </article>
      <div className="grid grid-cols-2 gap-2">
        <Button size="lg" variant={answer === true ? "destructive" : "outline"} onClick={() => choose(true)} disabled={answer !== null}>🚩 Scam</Button>
        <Button size="lg" variant={answer === false ? "default" : "outline"} onClick={() => choose(false)} disabled={answer !== null}>✅ Pas un scam</Button>
      </div>
      {answer !== null && (
        <div role="status" className={cn("space-y-2 rounded-xl p-4 text-sm", right ? "bg-gain/10" : "bg-loss/10")}>
          <p className={cn("font-semibold", right ? "text-gain" : "text-loss")}>{right ? "Bien vu." : "Raté."} {s.scam ? "C'est une arnaque (ou un piège très probable)." : "Pas d'arnaque ici."}</p>
          <p>{s.why}</p>
          {term && <Link href={`/lexique#${term.slug}`} className="text-violet-soft hover:underline">Lexique : {term.term} →</Link>}
          <div><Button onClick={next} data-testid="next-scenario">{i + 1 < N ? "Suivante" : "Voir le score"}</Button></div>
        </div>
      )}
    </div>
  )
}
