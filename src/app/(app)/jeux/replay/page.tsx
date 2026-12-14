import type { Metadata } from "next"
import Link from "next/link"
import { ReplayGame } from "@/components/games/replay-game"
import { FictiveMoneyBanner } from "@/components/layout/risk-banner"
export const metadata: Metadata = { title: "Replay" }

export default function Page() {
  return (
    <div className="space-y-5">
      <Link href="/jeux" className="text-sm text-muted-foreground hover:text-foreground">← Mini-jeux</Link>
      <h1 className="text-3xl font-bold">Replay</h1>
      <FictiveMoneyBanner className="top-14 z-20 rounded-lg" />
      <ReplayGame />
    </div>
  )
}
