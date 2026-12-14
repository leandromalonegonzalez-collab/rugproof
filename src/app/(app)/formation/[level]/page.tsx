import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { GraduationCap } from "lucide-react"
import { COURSES, lessonHref } from "@/content/course"
import { LEVELS, LEVEL_LABEL, type Level } from "@/lib/logic/levels"
import { Button } from "@/components/ui/button"
import { LessonCheck, LevelBadge, LockedNotice, ModuleProgress } from "@/components/course/level-status"

export function generateStaticParams() {
  return LEVELS.map((level) => ({ level }))
}

export async function generateMetadata({ params }: PageProps<"/formation/[level]">): Promise<Metadata> {
  const { level } = await params
  return { title: `Formation ${LEVEL_LABEL[level as Level] ?? ""}` }
}

export default async function LevelPage({ params }: PageProps<"/formation/[level]">) {
  const { level } = await params
  if (!LEVELS.includes(level as Level)) notFound()
  const lv = level as Level
  const c = COURSES[lv]
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/formation" className="text-sm text-muted-foreground hover:underline">← Formation</Link>
          <h1 className="text-3xl font-bold">{LEVEL_LABEL[lv]} <LevelBadge level={lv} /></h1>
          <p className="text-muted-foreground">{c.tagline}</p>
        </div>
        {c.examBank.length > 0 && (
          <Button asChild variant="outline"><Link href={`/formation/${lv}/examen`}><GraduationCap /> Examen final ({c.examSize} questions)</Link></Button>
        )}
      </div>
      <LockedNotice level={lv} />
      {c.modules.length === 0 && <p className="rounded-xl border bg-card p-5 text-muted-foreground">Contenu en préparation.</p>}
      {c.modules.map((m) => (
        <section key={m.slug} aria-labelledby={`m-${m.slug}`} className="rounded-2xl border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 id={`m-${m.slug}`} className="text-xl font-bold">{m.emoji} {m.title}</h2>
              <p className="text-sm text-muted-foreground">{m.description}</p>
            </div>
            <ModuleProgress ids={m.lessons.map((l) => l.id)} />
          </div>
          <ol className="mt-4 divide-y divide-border">
            {m.lessons.map((l, i) => (
              <li key={l.id}>
                <Link href={lessonHref(lv, m.slug, l.slug)} className="flex items-center gap-3 py-3 hover:text-gain">
                  <LessonCheck id={l.id} />
                  <span className="flex-1"><span className="text-muted-foreground">{i + 1}. </span>{l.title}</span>
                  <span className="text-xs text-muted-foreground">{l.minutes} min</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
