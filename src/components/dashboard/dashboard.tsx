"use client"

import Link from "next/link"
import { ArrowRight, Flame, Sparkles, Wallet, GraduationCap, ShieldCheck, Gamepad2, BookOpen, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useProgress, BADGES } from "@/lib/store"
import { usePortfolio } from "@/lib/trading-store"
import { useHydrated } from "@/hooks/use-hydrated"
import { rankFor, LEVEL_LABEL, LEVELS, isLevelUnlocked } from "@/lib/logic/levels"
import { nextLesson, lessonHref, levelProgress } from "@/content/course"
import { fmtUsd } from "@/lib/utils"

export function Dashboard() {
  const hydrated = useHydrated()
  const p = useProgress()
  const cash = usePortfolio((s) => s.cash)
  const positions = usePortfolio((s) => s.positions)
  if (!hydrated) return <div className="min-h-[150vh] animate-pulse rounded-2xl bg-surface" aria-busy="true" />

  const start = p.onboarding?.level ?? "debutant"
  const rank = rankFor(p.xp)
  const next = nextLesson(start, p.completedLessons)
  const invested = positions.reduce((s, x) => s + x.costUsd, 0)
  const passed = Object.fromEntries(LEVELS.map((l) => [l, !!p.exams[l]?.passed]))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Salut{p.displayName ? ` ${p.displayName}` : ""} 👋</h1>
        <p className="text-muted-foreground">Rang : <strong className="text-foreground">{rank.title}</strong>{rank.nextTitle && <> · encore {rank.toNext} XP pour « {rank.nextTitle} »</>}</p>
      </div>

      {!p.onboarding && (
        <div className="flex flex-col gap-3 rounded-2xl border border-violet/50 bg-violet/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="font-semibold">Fais le questionnaire de départ</p><p className="text-sm text-muted-foreground">2 minutes pour connaître ton niveau et ton parcours recommandé.</p></div>
          <Button asChild><Link href="/onboarding">Commencer <ArrowRight /></Link></Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<Sparkles className="size-4 text-violet-soft" />} label="XP" value={String(p.xp)} sub={<Progress value={rank.progress * 100} className="mt-2 h-1.5" aria-label="Progression du rang" />} />
        <Stat icon={<Flame className="size-4 text-warn" />} label="Série" value={`${p.streak.count} j`} sub={<span className="text-xs text-muted-foreground">Record : {p.streak.best} j</span>} />
        <Stat icon={<Wallet className="size-4 text-gain" />} label="Solde démo (fictif)" value={fmtUsd(cash)} sub={<span className="text-xs text-muted-foreground">{positions.length} position(s) · {fmtUsd(invested)} engagés</span>} />
        <Stat icon={<GraduationCap className="size-4 text-gain" />} label="Leçons" value={String(p.completedLessons.length)} sub={<span className="text-xs text-muted-foreground">Départ : {LEVEL_LABEL[start]}</span>} />
      </div>

      {next ? (
        <Link href={lessonHref(next.level, next.module.slug, next.lesson.slug)} className="group block rounded-2xl border bg-card p-5 transition hover:border-gain/60" data-testid="next-lesson">
          <p className="text-xs font-semibold tracking-wider text-gain uppercase">Prochaine leçon · {LEVEL_LABEL[next.level]}</p>
          <p className="mt-1 text-xl font-bold">{next.module.emoji} {next.lesson.title}</p>
          <p className="text-sm text-muted-foreground">{next.module.title} · {next.lesson.minutes} min</p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-gain">Continuer <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
        </Link>
      ) : (
        <div className="rounded-2xl border bg-card p-5"><p className="font-semibold">Toutes les leçons disponibles sont terminées. Passe les examens !</p></div>
      )}

      <section aria-labelledby="levels-h" className="rounded-2xl border bg-card p-5">
        <h2 id="levels-h" className="font-semibold">Progression par niveau</h2>
        <div className="mt-4 space-y-4">
          {LEVELS.map((l) => {
            const lp = levelProgress(l, p.completedLessons)
            const unlocked = isLevelUnlocked(l, p.onboarding?.level ?? null, passed)
            const exam = p.exams[l]
            return (
              <div key={l}>
                <div className="mb-1 flex justify-between text-sm">
                  <Link href={`/formation/${l}`} className="font-medium hover:underline">{LEVEL_LABEL[l]} {!unlocked && "🔒"}</Link>
                  <span className="text-muted-foreground">{lp.done}/{lp.total} leçons · examen {exam?.passed ? "✅" : exam ? `${Math.round(exam.best * 100)} %` : "—"}</span>
                </div>
                <Progress value={lp.pct * 100} className="h-2" aria-label={`Progression ${LEVEL_LABEL[l]}`} />
              </div>
            )
          })}
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Quick href="/anti-arnaques" icon={<ShieldCheck className="size-5 text-loss" />} title="Checklist anti-rug" />
        <Quick href="/jeux" icon={<Gamepad2 className="size-5 text-violet-soft" />} title="Mini-jeux" />
        <Quick href="/trading" icon={<Wallet className="size-5 text-gain" />} title="Compte démo" />
        <Quick href="/lexique" icon={<BookOpen className="size-5 text-warn" />} title="Lexique" />
      </div>

      <section aria-labelledby="badges-h" className="rounded-2xl border bg-card p-5">
        <h2 id="badges-h" className="flex items-center gap-2 font-semibold"><Trophy className="size-4 text-warn" /> Badges ({p.badges.length}/{Object.keys(BADGES).length})</h2>
        <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {Object.entries(BADGES).map(([id, b]) => {
            const has = p.badges.includes(id)
            return (
              <li key={id} title={`${b.label} — ${b.desc}`} className={`flex flex-col items-center gap-1 rounded-xl p-2 text-center ${has ? "bg-surface-2" : "text-muted-foreground"}`}>
                <span className={`text-2xl ${has ? "" : "opacity-30 grayscale"}`} aria-hidden>{b.emoji}</span>
                <span className="text-[11px] leading-tight">{b.label}</span>
                <span className="sr-only">{has ? "obtenu" : "non obtenu"} : {b.desc}</span>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

function Stat({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">{icon}{label}</p>
      <p className="mt-1 font-display text-2xl font-bold tabular-nums">{value}</p>
      {sub}
    </div>
  )
}

function Quick({ href, icon, title }: { href: string; icon: React.ReactNode; title: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-xl border bg-card p-4 transition hover:bg-surface-2">
      {icon}<span className="font-medium">{title}</span><ArrowRight className="ml-auto size-4 text-muted-foreground" />
    </Link>
  )
}
