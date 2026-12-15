import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ShieldAlert } from "lucide-react"
import { Checklist } from "@/components/anti-scam/checklist"
import { COURSES, lessonHref } from "@/content/course"
import { LessonCheck } from "@/components/course/level-status"

export const metadata: Metadata = { title: "Anti-arnaques : checklist avant d'acheter un token" }

export default function AntiScamPage() {
  const m = COURSES.debutant.modules.find((x) => x.slug === "anti-arnaques")!
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Anti-arnaques</h1>
        <p className="text-muted-foreground">Le module le plus important de Rugproof. Obligatoire, quel que soit ton niveau.</p>
      </div>
      <section aria-labelledby="mod-h" className="rounded-2xl border bg-card p-5">
        <h2 id="mod-h" className="text-xl font-bold">🛡️ Les leçons</h2>
        <ul className="mt-3 grid gap-1 sm:grid-cols-2">
          {m.lessons.map((l) => (
            <li key={l.id}><Link href={lessonHref("debutant", m.slug, l.slug)} className="flex items-center gap-2 rounded-lg p-2 hover:bg-surface-2"><LessonCheck id={l.id} />{l.title}</Link></li>
          ))}
        </ul>
      </section>
      <Link href="/jeux/scam-ou-pas" className="flex items-center gap-4 rounded-2xl border border-violet/50 bg-violet/10 p-5 hover:bg-violet/15">
        <ShieldAlert className="size-8 text-violet-soft" />
        <div className="flex-1"><p className="font-bold">Mini-jeu « Scam ou pas ? »</p><p className="text-sm text-muted-foreground">Fiches tokens et messages réalistes : à toi de trancher.</p></div>
        <ArrowRight className="size-5" />
      </Link>
      <section aria-labelledby="check-h" className="space-y-3">
        <h2 id="check-h" className="text-2xl font-bold">Checklist « Avant d&apos;acheter un token »</h2>
        <p className="text-sm text-muted-foreground">Ouvre la fiche du token (DexScreener, explorateur, outil de vérification) et coche chaque point. Un seul rouge critique = tu n&apos;achètes pas.</p>
        <Checklist />
      </section>
    </div>
  )
}
