export type Level = "debutant" | "intermediaire" | "expert"
export const LEVELS: Level[] = ["debutant", "intermediaire", "expert"]
export const LEVEL_LABEL: Record<Level, string> = { debutant: "Débutant", intermediaire: "Intermédiaire", expert: "Expert" }
export const PASS_THRESHOLD = 0.8

export const XP = {
  lesson: 20,
  quizPerfect: 10,
  examPassed: 150,
  examAttempt: 20,
  game: 15,
  gamePerfect: 15,
  dailyStreak: 5,
  journalEntry: 5,
} as const

/** Rank title from total XP (thresholds grow ~quadratically). */
export const RANKS = [
  { min: 0, title: "Cible facile" },
  { min: 100, title: "Curieux prudent" },
  { min: 300, title: "Détecteur de rugs" },
  { min: 700, title: "Gestionnaire de risque" },
  { min: 1400, title: "Trader discipliné" },
  { min: 2500, title: "Vétéran anti-scam" },
]

export function rankFor(xp: number) {
  let idx = 0
  RANKS.forEach((r, i) => { if (xp >= r.min) idx = i })
  const next = RANKS[idx + 1]
  const cur = RANKS[idx]
  return {
    title: cur.title,
    index: idx,
    nextTitle: next?.title ?? null,
    progress: next ? (xp - cur.min) / (next.min - cur.min) : 1,
    toNext: next ? next.min - xp : 0,
  }
}

export function examPassed(correct: number, total: number) {
  if (total <= 0) return false
  return correct / total >= PASS_THRESHOLD
}

export function nextLevel(l: Level): Level | null {
  const i = LEVELS.indexOf(l)
  return LEVELS[i + 1] ?? null
}

/** A level is unlocked if it is the starting level or below, or the previous level's exam was passed. */
export function isLevelUnlocked(level: Level, startLevel: Level | null, passed: Partial<Record<Level, boolean>>) {
  const i = LEVELS.indexOf(level)
  if (i === 0) return true
  if (startLevel && LEVELS.indexOf(startLevel) >= i) return true
  return !!passed[LEVELS[i - 1]]
}

/** Day key in local time, YYYY-MM-DD. */
export function dayKey(d: Date) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), da = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${da}`
}

function daysBetween(a: string, b: string) {
  const [ya, ma, da] = a.split("-").map(Number)
  const [yb, mb, db] = b.split("-").map(Number)
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86_400_000)
}

/** Update a daily streak given the last active day and today. */
export function updateStreak(streak: { count: number; last: string | null; best: number }, today: string) {
  if (streak.last === today) return { ...streak, changed: false }
  const gap = streak.last ? daysBetween(streak.last, today) : Infinity
  const count = gap === 1 ? streak.count + 1 : 1
  return { count, last: today, best: Math.max(streak.best, count), changed: true }
}
