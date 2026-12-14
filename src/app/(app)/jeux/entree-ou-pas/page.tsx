import type { Metadata } from "next"
import Link from "next/link"
import { EntryGame } from "@/components/games/entry-game"

export const metadata: Metadata = { title: "Entrée ou pas ?" }

export default function Page() {
  return (
    <div className="space-y-5">
      <Link href="/jeux" className="text-sm text-muted-foreground hover:text-foreground">← Mini-jeux</Link>
      <h1 className="text-3xl font-bold">Entrée ou pas ?</h1>
      <EntryGame />
    </div>
  )
}
