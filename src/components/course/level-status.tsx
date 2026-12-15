"use client"

import Link from "next/link"
import { Lock, CheckCircle2, Circle } from "lucide-react"
import { useHydrated } from "@/hooks/use-hydrated"
import { useProgress } from "@/lib/store"
import { isLevelUnlocked, LEVELS, LEVEL_LABEL, type Level } from "@/lib/logic/levels"
import { Progress } from "@/components/ui/progress"

export function useLevelAccess(level: Level) {
  const hydrated = useHydrated()
  const start = useProgress((s) => s.onboarding?.level ?? null)
  const exams = useProgress((s) => s.exams)
  const passed = Object.fromEntries(LEVELS.map((l) => [l, !!exams[l]?.passed]))
  return { hydrated, unlocked: !hydrated || isLevelUnlocked(level, start, passed), exam: exams[level] }
}

export function LockedNotice({ level }: { level: Level }) {
  const { unlocked, hydrated } = useLevelAccess(level)
  if (!hydrated || unlocked) return null
  const prev = LEVELS[LEVELS.indexOf(level) - 1]
  return (
    <div className="flex items-start gap-3 rounded-xl border border-warn/40 bg-warn/10 p-4 text-sm" role="status">
      <Lock className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
      <p>Niveau verrouillé. Obtiens au moins 80 % à <Link className="underline" href={`/formation/${prev}/examen`}>l&apos;examen {LEVEL_LABEL[prev]}</Link> pour le débloquer. Tu peux lire les leçons en avant-première, mais l&apos;XP et l&apos;examen seront disponibles après déblocage.</p>
    </div>
  )
}

export function LessonCheck({ id }: { id: string }) {
  const hydrated = useHydrated()
  const done = useProgress((s) => s.completedLessons.includes(id))
  return hydrated && done
    ? <CheckCircle2 className="size-4 shrink-0 text-gain" aria-label="Terminée" />
    : <Circle className="size-4 shrink-0 text-muted-foreground" aria-label="À faire" />
}

export function ModuleProgress({ ids }: { ids: string[] }) {
  const hydrated = useHydrated()
  const done = useProgress((s) => s.completedLessons.filter((x) => ids.includes(x)).length)
  const n = hydrated ? done : 0
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <Progress value={(n / Math.max(1, ids.length)) * 100} className="h-1.5 w-24" aria-label="Progression du module" />
      {n}/{ids.length}
    </div>
  )
}

export function LevelBadge({ level }: { level: Level }) {
  const { unlocked, exam, hydrated } = useLevelAccess(level)
  if (!hydrated) return null
  if (exam?.passed) return <span className="rounded-full bg-gain/15 px-2 py-0.5 text-xs font-semibold text-gain">Examen réussi</span>
  if (!unlocked) return <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted-foreground"><Lock className="size-3" />Verrouillé</span>
  return <span className="rounded-full bg-violet/15 px-2 py-0.5 text-xs font-semibold text-violet-soft">Ouvert</span>
}
