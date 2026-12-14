"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { XP, dayKey, updateStreak, examPassed, type Level } from "@/lib/logic/levels"
import type { Answers, OnboardingResult } from "@/lib/logic/onboarding"

export type GameId = "entree-ou-pas" | "replay" | "calcul-position" | "scam-ou-pas"

export interface ExamRecord { best: number; passed: boolean; attempts: number; lastAt: string }

export interface ProgressState {
  displayName: string
  onboarding: (OnboardingResult & { answers: Answers; completedAt: string }) | null
  xp: number
  completedLessons: string[]
  quizScores: Record<string, number>
  exams: Partial<Record<Level, ExamRecord>>
  streak: { count: number; last: string | null; best: number }
  badges: string[]
  games: Partial<Record<GameId, { plays: number; best: number; total: number }>>
  checklistRuns: number
  updatedAt: number
}

interface Actions {
  setDisplayName: (n: string) => void
  completeOnboarding: (answers: Answers, result: OnboardingResult) => void
  touchStreak: () => void
  completeLesson: (lessonId: string, quizCorrect: number, quizTotal: number) => void
  recordExam: (level: Level, correct: number, total: number) => { passed: boolean; pct: number }
  recordGame: (game: GameId, score: number, max: number) => void
  awardBadge: (id: string) => void
  addXp: (n: number) => void
  incChecklist: () => void
  hydrateFromRemote: (s: Partial<ProgressState>) => void
  resetProgress: () => void
}

const initial: ProgressState = {
  displayName: "",
  onboarding: null,
  xp: 0,
  completedLessons: [],
  quizScores: {},
  exams: {},
  streak: { count: 0, last: null, best: 0 },
  badges: [],
  games: {},
  checklistRuns: 0,
  updatedAt: 0,
}

export const useProgress = create<ProgressState & Actions>()(
  persist(
    (set, get) => {
      const touch = (patch: Partial<ProgressState>) => set({ ...patch, updatedAt: Date.now() })
      const badge = (id: string) => {
        if (!get().badges.includes(id)) touch({ badges: [...get().badges, id] })
      }
      return {
        ...initial,
        setDisplayName: (displayName) => touch({ displayName }),
        completeOnboarding: (answers, result) => {
          touch({ onboarding: { ...result, answers, completedAt: new Date().toISOString() }, xp: get().xp + 25 })
          badge("onboarding")
        },
        touchStreak: () => {
          const s = updateStreak(get().streak, dayKey(new Date()))
          if (!s.changed) return
          touch({ streak: { count: s.count, last: s.last, best: s.best }, xp: get().xp + (s.count > 1 ? XP.dailyStreak : 0) })
          if (s.count >= 3) badge("streak-3")
          if (s.count >= 7) badge("streak-7")
          if (s.count >= 30) badge("streak-30")
        },
        completeLesson: (lessonId, quizCorrect, quizTotal) => {
          const st = get()
          const first = !st.completedLessons.includes(lessonId)
          const prevScore = st.quizScores[lessonId] ?? -1
          const score = quizTotal ? quizCorrect / quizTotal : 1
          let gain = first ? XP.lesson : 0
          if (score === 1 && prevScore < 1) gain += XP.quizPerfect
          touch({
            completedLessons: first ? [...st.completedLessons, lessonId] : st.completedLessons,
            quizScores: { ...st.quizScores, [lessonId]: Math.max(prevScore, score) },
            xp: st.xp + gain,
          })
          if (first && st.completedLessons.length === 0) badge("first-lesson")
          get().touchStreak()
        },
        recordExam: (level, correct, total) => {
          const st = get()
          const pct = total ? correct / total : 0
          const passed = examPassed(correct, total)
          const prev = st.exams[level]
          const firstPass = passed && !prev?.passed
          touch({
            exams: {
              ...st.exams,
              [level]: { best: Math.max(prev?.best ?? 0, pct), passed: passed || !!prev?.passed, attempts: (prev?.attempts ?? 0) + 1, lastAt: new Date().toISOString() },
            },
            xp: st.xp + (firstPass ? XP.examPassed : XP.examAttempt),
          })
          if (firstPass) badge(`exam-${level}`)
          if (pct === 1) badge("exam-perfect")
          get().touchStreak()
          return { passed, pct }
        },
        recordGame: (game, score, max) => {
          const st = get()
          const g = st.games[game] ?? { plays: 0, best: 0, total: 0 }
          const perfect = max > 0 && score >= max
          touch({
            games: { ...st.games, [game]: { plays: g.plays + 1, best: Math.max(g.best, score), total: g.total + score } },
            xp: st.xp + XP.game + (perfect ? XP.gamePerfect : 0),
          })
          if (g.plays === 0) badge(`game-${game}`)
          get().touchStreak()
        },
        awardBadge: badge,
        addXp: (n) => touch({ xp: get().xp + n }),
        incChecklist: () => { touch({ checklistRuns: get().checklistRuns + 1 }); badge("checklist") },
        hydrateFromRemote: (s) => set({ ...s }),
        resetProgress: () => set({ ...initial, updatedAt: Date.now() }),
      }
    },
    { name: "rugproof-progress", version: 1 }
  )
)

export const BADGES: Record<string, { label: string; emoji: string; desc: string }> = {
  onboarding: { label: "Premier pas", emoji: "🧭", desc: "Questionnaire d'onboarding terminé" },
  "first-lesson": { label: "Curieux", emoji: "📘", desc: "Première leçon terminée" },
  "streak-3": { label: "Régulier", emoji: "🔥", desc: "3 jours d'affilée" },
  "streak-7": { label: "Discipliné", emoji: "📅", desc: "7 jours d'affilée" },
  "streak-30": { label: "Inarrêtable", emoji: "🏔️", desc: "30 jours d'affilée" },
  "exam-debutant": { label: "Bases solides", emoji: "🛡️", desc: "Examen Débutant réussi" },
  "exam-intermediaire": { label: "Lecteur de charts", emoji: "📈", desc: "Examen Intermédiaire réussi" },
  "exam-expert": { label: "Expert on-chain", emoji: "🔬", desc: "Examen Expert réussi" },
  "exam-perfect": { label: "Sans faute", emoji: "💯", desc: "100 % à un examen" },
  checklist: { label: "Vérificateur", emoji: "✅", desc: "Checklist « Avant d'acheter » utilisée" },
  "game-entree-ou-pas": { label: "Sniper patient", emoji: "🎯", desc: "Première partie d'« Entrée ou pas ? »" },
  "game-replay": { label: "Voyageur du temps", emoji: "⏪", desc: "Premier replay" },
  "game-calcul-position": { label: "Calculateur", emoji: "🧮", desc: "Première partie de « Calcul de position »" },
  "game-scam-ou-pas": { label: "Flaireur de scams", emoji: "🕵️", desc: "Première partie de « Scam ou pas ? »" },
  "first-trade": { label: "Premier trade", emoji: "🧪", desc: "Premier ordre sur le compte démo" },
  "stop-loss-hero": { label: "Ceinture de sécurité", emoji: "🪂", desc: "10 trades démo avec stop-loss" },
  "journal-5": { label: "Journaliste", emoji: "📝", desc: "5 raisons d'entrée rédigées" },
}
