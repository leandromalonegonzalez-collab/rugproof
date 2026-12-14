"use client"

import { useEffect, useRef } from "react"
import { getSupabaseBrowser } from "@/lib/supabase/client"
import { useProgress, type ProgressState } from "@/lib/store"
import { usePortfolio, type PortfolioState } from "@/lib/trading-store"
import { useUser } from "./use-user"

function weekStart(d = new Date()) {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  const day = (x.getUTCDay() + 6) % 7 // Monday = 0
  x.setUTCDate(x.getUTCDate() - day)
  return x.toISOString().slice(0, 10)
}

function pickProgress(s: ProgressState): ProgressState {
  const { displayName, onboarding, xp, completedLessons, quizScores, exams, streak, badges, games, checklistRuns, updatedAt } = s
  return { displayName, onboarding, xp, completedLessons, quizScores, exams, streak, badges, games, checklistRuns, updatedAt }
}
function pickPortfolio(s: PortfolioState): PortfolioState {
  const { startBalance, cash, positions, orders, history, equityCurve, resets, lessons, updatedAt } = s
  return { startBalance, cash, positions, orders, history, equityCurve, resets, lessons, updatedAt }
}

/** Keeps local state (source of truth, works offline / as guest) in sync with Supabase when signed in. */
export function AuthSync() {
  const { user } = useUser()
  const ready = useRef(false)

  useEffect(() => {
    const sb = getSupabaseBrowser()
    if (!sb || !user) return
    let cancelled = false
    ready.current = false

    const push = async () => {
      const p = pickProgress(useProgress.getState())
      const ws = weekStart()
      const baseKey = `rugproof-week-${user.id}`
      const base = JSON.parse(localStorage.getItem(baseKey) ?? "null") as { ws: string; xp: number } | null
      const baseline = base && base.ws === ws ? base : { ws, xp: p.xp }
      if (!base || base.ws !== ws) localStorage.setItem(baseKey, JSON.stringify(baseline))
      await sb.from("user_state").upsert({
        user_id: user.id,
        display_name: p.displayName || null,
        progress: p,
        portfolio: pickPortfolio(usePortfolio.getState()),
        weekly_xp: Math.max(0, p.xp - baseline.xp),
        week_start: ws,
        updated_at: new Date().toISOString(),
      })
    }

    ;(async () => {
      const { data } = await sb.from("user_state").select("progress, portfolio").eq("user_id", user.id).maybeSingle()
      if (cancelled) return
      const rp = data?.progress as ProgressState | undefined
      const rf = data?.portfolio as PortfolioState | undefined
      if (rp?.updatedAt && rp.updatedAt > useProgress.getState().updatedAt) useProgress.getState().hydrateFromRemote(rp)
      if (rf?.updatedAt && rf.updatedAt > usePortfolio.getState().updatedAt) usePortfolio.getState().hydrateFromRemote(rf)
      ready.current = true
      await push()
    })()

    let t: ReturnType<typeof setTimeout> | undefined
    const schedule = () => {
      if (!ready.current) return
      clearTimeout(t)
      t = setTimeout(push, 2500)
    }
    const u1 = useProgress.subscribe(schedule)
    const u2 = usePortfolio.subscribe(schedule)
    return () => { cancelled = true; clearTimeout(t); u1(); u2() }
  }, [user])

  return null
}
