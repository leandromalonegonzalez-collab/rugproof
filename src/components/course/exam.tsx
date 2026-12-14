"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { RotateCcw, Trophy, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { QuizQuestion } from "@/content/types"
import { drawExam, scoreAnswers } from "@/lib/logic/exam"
import { LEVEL_LABEL, nextLevel, PASS_THRESHOLD, type Level } from "@/lib/logic/levels"
import { useProgress } from "@/lib/store"
import { QuestionCard } from "./question-card"
import { useLevelAccess } from "./level-status"

export function Exam({ level, bank, size }: { level: Level; bank: QuizQuestion[]; size: number }) {
  const { unlocked, exam, hydrated } = useLevelAccess(level)
  const record = useProgress((s) => s.recordExam)
  const [qs, setQs] = useState<QuizQuestion[] | null>(null)
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const [result, setResult] = useState<{ passed: boolean; pct: number; correct: number } | null>(null)

  function start() {
    const drawn = drawExam(bank, size, Math.floor(Math.random() * 2 ** 31))
    setQs(drawn); setAnswers(drawn.map(() => null)); setResult(null)
    window.scrollTo({ top: 0 })
  }

  if (!qs) {
    return (
      <div className="space-y-4 rounded-2xl border bg-card p-6">
        <p>{Math.min(size, bank.length)} questions tirées au hasard parmi {bank.length}. Il faut <strong>{Math.round(PASS_THRESHOLD * 100)} %</strong> pour réussir. Chaque réponse est expliquée à la fin.</p>
        {hydrated && exam && <p className="text-sm text-muted-foreground">Meilleur score : {Math.round(exam.best * 100)} % · {exam.attempts} tentative(s) {exam.passed && "· ✅ réussi"}</p>}
        {hydrated && !unlocked ? (
          <p className="rounded-lg border border-warn/40 bg-warn/10 p-3 text-sm text-warn">Niveau verrouillé : réussis d&apos;abord l&apos;examen du niveau précédent.</p>
        ) : (
          <Button size="lg" onClick={start} disabled={bank.length === 0}>Commencer l&apos;examen</Button>
        )}
      </div>
    )
  }

  const answered = answers.filter((a) => a !== null).length
  function submit() {
    const s = scoreAnswers(qs!, answers)
    const r = record(level, s.correct, s.total)
    setResult({ ...r, correct: s.correct })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  const nl = nextLevel(level)

  return (
    <div className="space-y-4">
      {result ? (
        <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={`space-y-3 rounded-2xl border p-6 ${result.passed ? "border-gain/50 bg-gain/10" : "border-loss/50 bg-loss/10"}`} data-testid="exam-result">
          <p className="flex items-center gap-2 text-2xl font-bold">
            {result.passed ? <Trophy className="size-7 text-gain" /> : <XCircle className="size-7 text-loss" />}
            {Math.round(result.pct * 100)} % · {result.passed ? "Réussi !" : "Pas encore"}
          </p>
          <p className="text-sm">{result.correct}/{qs.length} bonnes réponses. {result.passed ? (nl ? `Le niveau ${LEVEL_LABEL[nl]} est débloqué.` : "Tu as terminé tous les niveaux. Respect.") : "Relis les explications ci-dessous et retente : les questions changent à chaque fois."}</p>
          <div className="flex flex-wrap gap-2">
            {result.passed && nl && <Button asChild><Link href={`/formation/${nl}`}>Niveau {LEVEL_LABEL[nl]}</Link></Button>}
            <Button variant="outline" onClick={start}><RotateCcw /> Nouvel examen</Button>
          </div>
        </motion.div>
      ) : (
        <div className="sticky top-14 z-10 flex items-center gap-3 rounded-xl border bg-background/95 p-3 backdrop-blur">
          <Progress value={(answered / qs.length) * 100} className="h-2" aria-label="Questions répondues" />
          <span className="shrink-0 text-sm tabular-nums">{answered}/{qs.length}</span>
        </div>
      )}
      {qs.map((q, i) => (
        <QuestionCard key={q.id} q={q} index={i} value={answers[i]} reveal={!!result} onChange={(v) => setAnswers((a) => a.map((x, j) => (j === i ? v : x)))} />
      ))}
      {!result && <Button size="lg" className="w-full" disabled={answered < qs.length} onClick={submit}>Valider l&apos;examen</Button>}
    </div>
  )
}
