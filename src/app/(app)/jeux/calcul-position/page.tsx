import type { Metadata } from "next"
import Link from "next/link"
import { CalcGame } from "@/components/games/calc-game"

export const metadata: Metadata = { title: "Calcul de position" }

export default function Page() {
  return (
    <div className="space-y-5">
      <Link href="/jeux" className="text-sm text-muted-foreground hover:text-foreground">← Mini-jeux</Link>
      <h1 className="text-3xl font-bold">Calcul de position</h1>
      <CalcGame />
    </div>
  )
}
