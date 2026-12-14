"use client"

import Link from "next/link"
import { Flame, Sparkles, UserRound } from "lucide-react"
import { Logo } from "@/components/brand/logo"
import { useProgress } from "@/lib/store"
import { useHydrated } from "@/hooks/use-hydrated"
import { useUser } from "@/components/auth/use-user"

export function AppHeader() {
  const hydrated = useHydrated()
  const xp = useProgress((s) => s.xp)
  const streak = useProgress((s) => s.streak.count)
  const { user } = useUser()
  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/dashboard" aria-label="Tableau de bord"><Logo className="text-lg" /></Link>
        <div className="flex items-center gap-2 text-sm">
          <span className="flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1" title="Série de jours">
            <Flame className="size-4 text-warn" aria-hidden /><span className="tabular-nums">{hydrated ? streak : 0}</span>
            <span className="sr-only">jours de série</span>
          </span>
          <span className="flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1" title="Points d'expérience">
            <Sparkles className="size-4 text-violet" aria-hidden /><span className="tabular-nums">{hydrated ? xp : 0}</span> XP
          </span>
          <Link href={user ? "/profil" : "/auth/connexion"} className="grid size-8 place-items-center rounded-full bg-surface-2 hover:bg-accent" aria-label={user ? "Mon profil" : "Se connecter"}>
            <UserRound className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </header>
  )
}
