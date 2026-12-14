import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Clock } from "lucide-react"
import { COURSES, getLesson, lessonHref } from "@/content/course"
import { LEVELS, LEVEL_LABEL, type Level } from "@/lib/logic/levels"
import { Blocks } from "@/components/course/blocks"
import { LessonQuiz } from "@/components/course/lesson-quiz"
import { LockedNotice } from "@/components/course/level-status"

export function generateStaticParams() {
  return LEVELS.flatMap((level) => COURSES[level].modules.flatMap((m) => m.lessons.map((l) => ({ level, module: m.slug, lesson: l.slug }))))
}

export async function generateMetadata({ params }: PageProps<"/formation/[level]/[module]/[lesson]">): Promise<Metadata> {
  const { level, module, lesson } = await params
  const r = getLesson(level as Level, module, lesson)
  return { title: r ? r.lesson.title : "Leçon" }
}

export default async function LessonPage({ params }: PageProps<"/formation/[level]/[module]/[lesson]">) {
  const { level, module, lesson } = await params
  const lv = level as Level
  const r = getLesson(lv, module, lesson)
  if (!r) notFound()
  const { module: m, lesson: l, next } = r
  const modules = COURSES[lv].modules
  const nextModule = modules[modules.findIndex((x) => x.slug === m.slug) + 1]
  const nextHref = next
    ? lessonHref(lv, m.slug, next.slug)
    : nextModule ? lessonHref(lv, nextModule.slug, nextModule.lessons[0].slug) : `/formation/${lv}/examen`
  const nextLabel = next ? `Leçon suivante : ${next.title}` : nextModule ? `Module suivant : ${nextModule.title}` : "Passer l'examen final"
  const idx = m.lessons.findIndex((x) => x.slug === l.slug)

  return (
    <article className="mx-auto max-w-2xl space-y-6">
      <nav aria-label="Fil d'Ariane" className="text-sm text-muted-foreground">
        <Link href="/formation" className="hover:underline">Formation</Link> / <Link href={`/formation/${lv}`} className="hover:underline">{LEVEL_LABEL[lv]}</Link> / {m.title}
      </nav>
      <LockedNotice level={lv} />
      <header className="space-y-2">
        <p className="text-xs font-semibold tracking-wider text-gain uppercase">{m.emoji} {m.title} · leçon {idx + 1}/{m.lessons.length}</p>
        <h1 className="text-3xl font-bold">{l.title}</h1>
        <p className="flex items-center gap-1 text-sm text-muted-foreground"><Clock className="size-4" /> {l.minutes} min · les mots soulignés ouvrent le lexique</p>
      </header>
      <Blocks blocks={l.blocks} />
      <LessonQuiz lessonId={l.id} quiz={l.quiz} nextHref={nextHref} nextLabel={nextLabel} />
    </article>
  )
}
