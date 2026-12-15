"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, ArrowRight, ShieldAlert, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { QUESTIONS, scoreOnboarding, type Answers, type OnboardingResult } from "@/lib/logic/onboarding"
import { LEVEL_LABEL } from "@/lib/logic/levels"
import { useProgress } from "@/lib/store"
import { cn } from "@/lib/utils"

const RISK_LABEL = { prudent: "Prudent", equilibre: "Équilibré", aventureux: "Aventureux" } as const

export function OnboardingFlow() {
  const router = useRouter()
  const complete = useProgress((s) => s.completeOnboarding)
  const setName = useProgress((s) => s.setDisplayName)
  const [step, setStep] = useState(-1) // -1 = intro
  const [name, setNameInput] = useState("")
  const [answers, setAnswers] = useState<Answers>({})
  const [result, setResult] = useState<OnboardingResult | null>(null)

  const q = QUESTIONS[step]
  const total = QUESTIONS.length

  function choose(optionId: string) {
    const next = { ...answers, [q.id]: optionId }
    setAnswers(next)
    setTimeout(() => {
      if (step + 1 < total) setStep(step + 1)
      else {
        const r = scoreOnboarding(next)
        complete(next, r)
        if (name.trim()) setName(name.trim().slice(0, 40))
        setResult(r)
      }
    }, 180)
  }

  if (result) {
    const rich = result.flags.includes("rich-quick")
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6" data-testid="onboarding-result">
        <div className="rounded-2xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Ton point de départ</p>
          <h2 className="mt-1 text-3xl font-bold">Niveau <span className="text-gain">{LEVEL_LABEL[result.level]}</span></h2>
          <p className="mt-2 text-muted-foreground">Profil de risque : <strong className="text-foreground">{RISK_LABEL[result.riskProfile]}</strong></p>
        </div>
        {result.messages.map((m, i) => (
          <div key={i} role={rich && i === 0 ? "alert" : undefined} className={cn("flex gap-3 rounded-xl border p-4 text-sm", rich && i === 0 ? "border-loss/50 bg-loss/10" : "border-violet/40 bg-violet/10")}>
            <ShieldAlert className={cn("mt-0.5 size-5 shrink-0", rich && i === 0 ? "text-loss" : "text-violet-soft")} aria-hidden />
            <p>{m}</p>
          </div>
        ))}
        <div className="rounded-2xl border bg-card p-6">
          <h3 className="font-semibold">Ton parcours recommandé</h3>
          <ol className="mt-4 space-y-3">
            {result.path.map((p, i) => (
              <li key={p.href} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gain/15 text-sm font-bold text-gain">{i + 1}</span>
                <div><Link href={p.href} className="font-medium hover:underline">{p.title}</Link><p className="text-sm text-muted-foreground">{p.why}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <Button size="lg" className="w-full" onClick={() => router.push("/dashboard")}>Aller à mon tableau de bord <ArrowRight /></Button>
      </motion.div>
    )
  }

  if (step === -1) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">On fait connaissance ?</h1>
          <p className="text-muted-foreground">{total} questions, 2 minutes. Pas de bonne ou mauvaise réponse sur ton profil : on veut juste t&apos;orienter au bon endroit. Quelques questions testent tes connaissances, réponds honnêtement.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="pseudo">Ton pseudo (optionnel)</Label>
          <Input id="pseudo" value={name} onChange={(e) => setNameInput(e.target.value)} maxLength={40} placeholder="ex. SatoshiPrudent" autoComplete="nickname" />
          <p className="text-xs text-muted-foreground">Jamais ton vrai nom ni ton adresse de wallet.</p>
        </div>
        <Button size="lg" className="w-full" onClick={() => setStep(0)}>C&apos;est parti <ArrowRight /></Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon-sm" onClick={() => setStep(step - 1)} aria-label="Question précédente"><ArrowLeft /></Button>
        <Progress value={(step / total) * 100} className="h-2" aria-label="Progression du questionnaire" />
        <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{step + 1}/{total}</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.fieldset key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.18 }} className="space-y-4">
          <legend className="font-display text-2xl font-bold">{q.title}</legend>
          {q.kind === "quiz" && <p className="text-xs font-semibold tracking-wider text-violet-soft uppercase">Question de connaissance</p>}
          <div className="grid gap-3">
            {q.options.map((o) => {
              const selected = answers[q.id] === o.id
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => choose(o.id)}
                  aria-pressed={selected}
                  className={cn("flex items-center justify-between gap-3 rounded-xl border bg-card p-4 text-left transition hover:border-violet/60 hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring", selected && "border-gain bg-gain/10")}
                >
                  <span>{o.label}</span>
                  {selected && <Check className="size-4 text-gain" aria-hidden />}
                </button>
              )
            })}
          </div>
        </motion.fieldset>
      </AnimatePresence>
    </div>
  )
}
