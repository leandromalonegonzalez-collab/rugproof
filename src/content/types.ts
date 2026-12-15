import type { Level } from "@/lib/logic/levels"

/** Inline text supports glossary links: [[slippage]] or [[texte affiché|slug-du-terme]] and **gras**. */
export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "callout"; tone: "tip" | "warn" | "danger"; text: string }
  | { type: "example"; title: string; text: string }
  | { type: "diagram"; id: DiagramId; caption?: string }

export type DiagramId =
  | "blockchain" | "wallet-keys" | "cex-dex" | "mcap" | "liquidity-pool" | "slippage" | "order-types"
  | "candle" | "support-resistance" | "trend" | "risk-reward" | "position-size" | "rug-pull" | "honeypot"
  | "pump-dump" | "bonding-curve" | "holders" | "drawdown" | "rsi-ma"
  | "chart-types" | "heikin-renko" | "log-scale" | "candle-patterns" | "chart-patterns"

export interface QuizQuestion {
  id: string
  q: string
  options: string[]
  answer: number
  explain: string
}

export interface Lesson {
  id: string // globally unique: `${level}/${module}/${slug}`
  slug: string
  title: string
  minutes: number
  blocks: Block[]
  quiz: QuizQuestion[]
}

export interface Module {
  slug: string
  title: string
  description: string
  emoji: string
  lessons: Lesson[]
}

export interface LevelCourse {
  level: Level
  title: string
  tagline: string
  modules: Module[]
  examBank: QuizQuestion[]
  examSize: number
}

/** Helper to build lessons with fully-qualified ids. */
export function mod(level: Level, slug: string, meta: Omit<Module, "slug" | "lessons">, lessons: Omit<Lesson, "id">[]): Module {
  return { slug, ...meta, lessons: lessons.map((l) => ({ ...l, id: `${level}/${slug}/${l.slug}` })) }
}
