import type { QuizQuestion } from "@/content/types"

/** Deterministic PRNG (mulberry32) so exams can be reproduced in tests. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Draw `n` random questions and shuffle each question's options (answer index remapped). */
export function drawExam(bank: QuizQuestion[], n: number, seed = Date.now()): QuizQuestion[] {
  const rand = rng(seed)
  return shuffle(bank, rand).slice(0, Math.min(n, bank.length)).map((q) => {
    const order = shuffle(q.options.map((_, i) => i), rand)
    return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) }
  })
}

export function scoreAnswers(questions: QuizQuestion[], answers: (number | null)[]) {
  const correct = questions.reduce((s, q, i) => s + (answers[i] === q.answer ? 1 : 0), 0)
  return { correct, total: questions.length, pct: questions.length ? correct / questions.length : 0 }
}
