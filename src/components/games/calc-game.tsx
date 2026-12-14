"use client"

import { useEffect, useRef, useState } from "react"
import { Timer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { rng } from "@/lib/logic/exam"
import { calcExplanation, checkCalc, makeCalcQuestion, type CalcQuestion } from "@/lib/logic/games/position-calc"
import { useProgress } from "@/lib/store"
import { cn, fmtPrice } from "@/lib/utils"
import { GameResult } from "./game-result"

const QUESTIONS = 8
const SECONDS = 120

export function CalcGame() {
  const recordGame = useProgress((s) => s.recordGame)
  const [qs, setQs] = useState<CalcQuestion[] | null>(null)
  const [i, setI] = useState(0)
  const [value, setValue] = useState("")
  const [answered, setAnswered] = useState<boolean | null>(null)
  const [correct, setCorrect] = useState(0)
  const [left, setLeft] = useState(SECONDS)
  const [done, setDone] = useState(false)
  const recorded = useRef(false)

  const start = () => {
    const r = rng(Date.now())
    setQs(Array.from({ length: QUESTIONS }, () => makeCalcQuestion(r)))
    setI(0); setValue(""); setAnswered(null); setCorrect(0); setLeft(SECONDS); setDone(false); recorded.current = false
  }

  useEffect(() => {
    if (!qs || done) return
    const t = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000)
    return () => window.clearInterval(t)
  }, [qs, done])

  const finished = done || left === 0 || (qs != null && i >= QUESTIONS)
  useEffect(() => {
    if (finished && qs && !recorded.current) { recorded.current = true; recordGame("calcul-position", correct, QUESTIONS) }
  }, [finished, qs, correct, recordGame])

  if (!qs) {
    return (
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <p>On te donne un capital, un prix d&apos;entrée et un stop-loss. Calcule <strong>combien de dollars investir</strong> pour que, si le stop est touché, tu perdes exactement le pourcentage de risque demandé.</p>
        <p className="rounded-lg bg-surface-2 p-3 text-sm">Formule : taille = (capital × risque %) ÷ distance au stop (en %). Tolérance : ±5 %. {QUESTIONS} questions en {SECONDS} secondes.</p>
        <Button onClick={start} data-testid="start-game">Lancer le chrono</Button>
      </div>
    )
  }

  if (finished) return <GameResult score={correct} max={QUESTIONS} onReplay={start} title="Bonnes réponses" />

  const q = qs[i]
  const submit = () => {
    const ok = checkCalc(q, Number(value.replace(",", ".").replace(/\s/g, "")))
    setAnswered(ok)
    if (ok) setCorrect((c) => c + 1)
  }
  const next = () => {
    setValue(""); setAnswered(null)
    if (i + 1 >= QUESTIONS) setDone(true)
    setI(i + 1)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span>Question <strong>{i + 1}</strong> / {QUESTIONS} · {correct} juste(s)</span>
        <span className={cn("inline-flex items-center gap-1 font-semibold", left <= 15 && "text-loss")}><Timer className="size-4" /> {left} s</span>
      </div>
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-5">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div><dt className="text-xs text-muted-foreground">Capital</dt><dd className="text-lg font-semibold">{q.capital.toLocaleString("fr-FR")} $</dd></div>
          <div><dt className="text-xs text-muted-foreground">Risque max</dt><dd className="text-lg font-semibold">{String(q.riskPct).replace(".", ",")} %</dd></div>
          <div><dt className="text-xs text-muted-foreground">Entrée</dt><dd className="text-lg font-semibold">{fmtPrice(q.entry)}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Stop-loss</dt><dd className="text-lg font-semibold text-loss">{fmtPrice(q.stop)}</dd></div>
        </dl>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (answered === null) submit(); else next() }}>
          <Input autoFocus aria-label="Taille de position en dollars" inputMode="decimal" placeholder="Montant à investir ($)" value={value} disabled={answered !== null} onChange={(e) => setValue(e.target.value)} />
          {answered === null ? <Button type="submit" disabled={!value}>Valider</Button> : <Button type="submit" data-testid="next-question">Suivante</Button>}
        </form>
        {answered !== null && (
          <div role="status" className={cn("rounded-lg p-3 text-sm", answered ? "bg-gain/10 text-gain" : "bg-loss/10 text-loss")}>
            <p className="font-semibold">{answered ? "Juste !" : `Raté : la bonne taille était ≈ ${Math.round(q.answer)} $.`}</p>
            <p className="text-foreground/80">{calcExplanation(q)}</p>
          </div>
        )}
      </div>
    </div>
  )
}
