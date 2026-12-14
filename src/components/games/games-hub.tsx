"use client"

import Link from "next/link"
import { useHydrated } from "@/hooks/use-hydrated"
import { useProgress, type GameId } from "@/lib/store"

export const GAMES: { id: GameId; emoji: string; title: string; desc: string; max: number }[] = [
  { id: "entree-ou-pas", emoji: "🎯", title: "Entrée ou pas ?", desc: "Un vrai graphique se fige : acheter, attendre ou vendre ? Noté sur la décision et le risque.", max: 500 },
  { id: "replay", emoji: "⏪", title: "Replay", desc: "Rejoue une séance passée en accéléré avec 1 000 $ fictifs.", max: 100 },
  { id: "calcul-position", emoji: "🧮", title: "Calcul de position", desc: "Contre la montre : quelle taille pour ne risquer que 1 % ?", max: 8 },
  { id: "scam-ou-pas", emoji: "🕵️", title: "Scam ou pas ?", desc: "DM, airdrops, pages de tokens : repère les arnaques.", max: 10 },
]

export function GamesHub() {
  const hydrated = useHydrated()
  const games = useProgress((s) => s.games)
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {GAMES.map((g) => {
        const rec = hydrated ? games[g.id] : undefined
        return (
          <li key={g.id}>
            <Link href={`/jeux/${g.id}`} className="block h-full rounded-2xl border border-border bg-surface p-5 transition hover:border-violet/60" data-testid="game-card">
              <p className="text-3xl" aria-hidden>{g.emoji}</p>
              <h2 className="mt-2 font-display text-xl font-bold">{g.title}</h2>
              <p className="text-sm text-muted-foreground">{g.desc}</p>
              <p className="mt-3 text-xs text-muted-foreground">{rec ? `Meilleur score : ${rec.best} / ${g.max} · ${rec.plays} partie(s)` : "Pas encore joué · +15 XP par partie"}</p>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
