"use client"

import { Check, X } from "lucide-react"
import type { QuizQuestion } from "@/content/types"
import { cn } from "@/lib/utils"
import { RichText } from "./rich-text"

export function QuestionCard({ q, index, value, onChange, reveal }: { q: QuizQuestion; index: number; value: number | null; onChange: (i: number) => void; reveal: boolean }) {
  return (
    <fieldset className="space-y-3 rounded-xl border bg-card p-4" data-testid="question">
      <legend className="sr-only">Question {index + 1}</legend>
      <p className="font-semibold"><span className="text-muted-foreground">{index + 1}. </span><RichText text={q.q} /></p>
      <div className="grid gap-2">
        {q.options.map((o, i) => {
          const chosen = value === i
          const good = reveal && i === q.answer
          const bad = reveal && chosen && i !== q.answer
          return (
            <button
              key={i}
              type="button"
              disabled={reveal}
              aria-pressed={chosen}
              onClick={() => onChange(i)}
              className={cn(
                "flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition enabled:hover:border-violet/60 enabled:hover:bg-surface-2",
                chosen && !reveal && "border-violet bg-violet/10",
                good && "border-gain bg-gain/10",
                bad && "border-loss bg-loss/10"
              )}
            >
              <span>{o}</span>
              {good && <Check className="size-4 shrink-0 text-gain" aria-label="Bonne réponse" />}
              {bad && <X className="size-4 shrink-0 text-loss" aria-label="Mauvaise réponse" />}
            </button>
          )
        })}
      </div>
      {reveal && (
        <p className={cn("rounded-lg p-3 text-sm", value === q.answer ? "bg-gain/10" : "bg-loss/10")} role="status">
          <strong>{value === q.answer ? "Exact. " : "Pas tout à fait. "}</strong><RichText text={q.explain} />
        </p>
      )}
    </fieldset>
  )
}
