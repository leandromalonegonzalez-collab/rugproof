"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { QuizQuestion } from "@/content/types"
import { useProgress } from "@/lib/store"
import { useHydrated } from "@/hooks/use-hydrated"
import { scoreAnswers } from "@/lib/logic/exam"
import { QuestionCard } from "./question-card"

export function LessonQuiz({ lessonId, quiz, nextHref, nextLabel }: { lessonId: string; quiz: QuizQuestion[]; nextHref: string; nextLabel: string }) {
  const hydrated = useHydrated()
  const complete = useProgress((s) => s.completeLesson)
  const alreadyDone = useProgress((s) => s.completedLessons.includes(lessonId))
  const [answers, setAnswers] = useState<(number | null)[]>(() => quiz.map(() => null))
  const [checked, setChecked] = useState(false)
  const [done, setDone] = useState(false)
  const all = answers.every((a) => a !== null)
  const score = scoreAnswers(quiz, answers)

  function check() {
    setChecked(true)
    complete(lessonId, score.correct, score.total)
    setDone(true)
  }

  return (
    <section aria-labelledby="quiz-h" className="space-y-4">
      <h2 id="quiz-h" className="text-xl font-bold">Mini-quiz</h2>
      {quiz.map((q, i) => (
        <QuestionCard key={q.id} q={q} index={i} value={answers[i]} reveal={checked} onChange={(v) => setAnswers((a) => a.map((x, j) => (j === i ? v : x)))} />
      ))}
      {!checked ? (
        <Button size="lg" className="w-full" disabled={!all} onClick={check}>Valider mes réponses</Button>
      ) : (
        <div className="space-y-3 rounded-xl border border-gain/40 bg-gain/10 p-4" data-testid="lesson-done">
          <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="size-5 text-gain" /> Leçon terminée · {score.correct}/{score.total} bonnes réponses</p>
          {score.correct < score.total && <p className="text-sm text-muted-foreground">Relis les explications ci-dessus : elles reviendront à l&apos;examen.</p>}
          <Button asChild className="w-full"><Link href={nextHref}>{nextLabel} <ArrowRight /></Link></Button>
        </div>
      )}
      {hydrated && alreadyDone && !done && <p className="text-center text-xs text-muted-foreground">Tu as déjà terminé cette leçon. Tu peux refaire le quiz.</p>}
    </section>
  )
}
