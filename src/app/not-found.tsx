import Link from "next/link"
import type { Metadata } from "next"
import { Logo } from "@/components/brand/logo"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Page introuvable" }

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <Logo />
      <h1 className="text-3xl font-bold">Page introuvable</h1>
      <p className="text-muted-foreground">Ce lien ne mène nulle part. Comme certains tokens, il a peut-être disparu du jour au lendemain.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild><Link href="/">Accueil</Link></Button>
        <Button asChild variant="outline"><Link href="/dashboard">Tableau de bord</Link></Button>
      </div>
    </main>
  )
}
