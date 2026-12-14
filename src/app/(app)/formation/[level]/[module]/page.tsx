import { notFound, redirect } from "next/navigation"
import { COURSES, getModule, lessonHref } from "@/content/course"
import { LEVELS, type Level } from "@/lib/logic/levels"

export function generateStaticParams() {
  return LEVELS.flatMap((level) => COURSES[level].modules.map((m) => ({ level, module: m.slug })))
}

export default async function ModulePage({ params }: PageProps<"/formation/[level]/[module]">) {
  const { level, module } = await params
  const m = getModule(level as Level, module)
  if (!m || !m.lessons[0]) notFound()
  redirect(lessonHref(level as Level, m.slug, m.lessons[0].slug))
}
