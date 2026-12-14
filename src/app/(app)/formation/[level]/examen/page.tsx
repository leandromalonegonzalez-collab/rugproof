import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { COURSES } from "@/content/course"
import { LEVELS, LEVEL_LABEL, type Level } from "@/lib/logic/levels"
import { Exam } from "@/components/course/exam"

export function generateStaticParams() {
  return LEVELS.map((level) => ({ level }))
}

export async function generateMetadata({ params }: PageProps<"/formation/[level]/examen">): Promise<Metadata> {
  const { level } = await params
  return { title: `Examen ${LEVEL_LABEL[level as Level] ?? ""}` }
}

export default async function ExamPage({ params }: PageProps<"/formation/[level]/examen">) {
  const { level } = await params
  if (!LEVELS.includes(level as Level)) notFound()
  const c = COURSES[level as Level]
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href={`/formation/${level}`} className="text-sm text-muted-foreground hover:underline">← {LEVEL_LABEL[level as Level]}</Link>
      <h1 className="text-3xl font-bold">Examen {LEVEL_LABEL[level as Level]}</h1>
      <Exam level={level as Level} bank={c.examBank} size={c.examSize} />
    </div>
  )
}
