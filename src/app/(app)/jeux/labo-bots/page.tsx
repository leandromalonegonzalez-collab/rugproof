import type { Metadata } from "next"
import Link from "next/link"
import { BotLab } from "@/components/games/bot-lab"
import { FictiveMoneyBanner, RiskBanner } from "@/components/layout/risk-banner"

export const metadata: Metadata = { title: "Labo des bots" }

export default function Page() {
  return (
    <div className="space-y-5">
      <Link href="/jeux" className="text-sm text-muted-foreground hover:text-foreground">← Mini-jeux</Link>
      <div>
        <h1 className="text-3xl font-bold">Labo des bots</h1>
        <p className="text-muted-foreground">Regarde un bot de trading appliquer sa règle bougie par bougie, avec de l&apos;argent fictif. Le but : comprendre pourquoi une stratégie gagne ou perd, et pourquoi aucun bot ne garantit de gain.</p>
      </div>
      <FictiveMoneyBanner className="top-14 z-20 rounded-lg" />
      <RiskBanner compact />
      <BotLab />
    </div>
  )
}
