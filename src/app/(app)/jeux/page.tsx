import type { Metadata } from "next"
import Link from "next/link"
import { GamesHub } from "@/components/games/games-hub"
import { Leaderboard } from "@/components/games/leaderboard"

export const metadata: Metadata = { title: "Mini-jeux" }

export default function GamesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mini-jeux</h1>
        <p className="text-muted-foreground">Entraîne tes réflexes sur de vraies données historiques. Les scores récompensent la gestion du risque, pas la chance.</p>
      </div>
      <GamesHub />
      <Link href="/jeux/labo-bots" className="block rounded-2xl border border-border bg-surface p-5 transition hover:border-violet/60" data-testid="bot-lab-card">
        <p className="text-3xl" aria-hidden>🤖</p>
        <h2 className="mt-2 font-display text-xl font-bold">Labo des bots</h2>
        <p className="text-sm text-muted-foreground">Regarde 4 bots de trading jouer avec 1 000 $ fictifs sur de vraies séances, puis teste-les sur 30 séances : tu verras qu&apos;aucun ne gagne à tous les coups.</p>
      </Link>
      <Leaderboard />
    </div>
  )
}
