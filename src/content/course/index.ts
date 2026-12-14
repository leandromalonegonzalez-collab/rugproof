import type { Level } from "@/lib/logic/levels"
import type { Lesson, LevelCourse, Module } from "../types"
import { debutant } from "./debutant"
import { intermediaire } from "./intermediaire"
import { expert } from "./expert"

export const COURSES: Record<Level, LevelCourse> = { debutant, intermediaire, expert }

export function getModule(level: Level, slug: string): Module | undefined {
  return COURSES[level]?.modules.find((m) => m.slug === slug)
}

export function getLesson(level: Level, moduleSlug: string, lessonSlug: string) {
  const m = getModule(level, moduleSlug)
  const idx = m?.lessons.findIndex((l) => l.slug === lessonSlug) ?? -1
  if (!m || idx < 0) return undefined
  return { module: m, lesson: m.lessons[idx], prev: m.lessons[idx - 1], next: m.lessons[idx + 1] }
}

export function allLessons(level: Level): { module: Module; lesson: Lesson }[] {
  return COURSES[level].modules.flatMap((m) => m.lessons.map((lesson) => ({ module: m, lesson })))
}

export function lessonHref(level: Level, moduleSlug: string, lessonSlug: string) {
  return `/formation/${level}/${moduleSlug}/${lessonSlug}`
}

/** First lesson not yet completed, starting from the given level (anti-scam module first for everyone). */
export function nextLesson(startLevel: Level, completed: string[]) {
  const done = new Set(completed)
  const antiScam = getModule("debutant", "anti-arnaques")
  const firstScam = antiScam?.lessons.find((l) => !done.has(l.id))
  if (firstScam && antiScam) return { level: "debutant" as Level, module: antiScam, lesson: firstScam }
  const order: Level[] = ["debutant", "intermediaire", "expert"]
  for (const lv of order.slice(order.indexOf(startLevel))) {
    for (const { module, lesson } of allLessons(lv)) if (!done.has(lesson.id)) return { level: lv, module, lesson }
  }
  return null
}

export function levelProgress(level: Level, completed: string[]) {
  const ls = allLessons(level)
  const done = ls.filter((x) => completed.includes(x.lesson.id)).length
  return { done, total: ls.length, pct: ls.length ? done / ls.length : 0 }
}
