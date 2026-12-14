import type { Metadata } from "next"
import Link from "next/link"
import { ScamGame } from "@/components/games/scam-game"

export const metadata: Metadata = { title: "Scam ou pas ?" }

export default function Page() {
  return (
    <div className="space-y-5">
      <Link href="/jeux" className="text-sm text-muted-foreground hover:text-foreground">← Mini-jeux</Link>
      <h1 className="text-3xl font-bold">Scam ou pas ?</h1>
      <ScamGame />
    </div>
  )
}
