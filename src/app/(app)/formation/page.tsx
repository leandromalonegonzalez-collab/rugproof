import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { COURSES } from "@/content/course"
import { LEVELS, LEVEL_LABEL } from "@/lib/logic/levels"
import { LevelBadge, ModuleProgress } from "@/components/course/level-status"

export const metadata: Metadata = { title: "Formation" }

export default function FormationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Formation</h1>
        <p className="text-muted-foreground">3 niveaux. Pour passer au suivant : 80 % minimum à l&apos;examen final. Le module anti-arnaques est obligatoire pour tout le monde.</p>
      </div>
      <div className="grid gap-4">
        {LEVELS.map((l, i) => {
          const c = COURSES[l]
          const ids = c.modules.flatMap((m) => m.lessons.map((x) => x.id))
          return (
            <Link key={l} href={`/formation/${l}`} className="group rounded-2xl border bg-card p-5 transition hover:border-violet/60">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Niveau {i + 1}</p>
                <LevelBadge level={l} />
              </div>
              <h2 className="mt-1 text-2xl font-bold">{LEVEL_LABEL[l]}</h2>
              <p className="text-sm text-muted-foreground">{c.tagline || "Bientôt disponible."}</p>
              <div className="mt-3 flex items-center justify-between">
                <ModuleProgress ids={ids} />
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-gain">{c.modules.length} modules <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
