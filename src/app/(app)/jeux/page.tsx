import type { Metadata } from "next"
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
      <Leaderboard />
    </div>
  )
}
