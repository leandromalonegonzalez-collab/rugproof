import type { Metadata } from "next"
import { TradingHome } from "@/components/trading/trading-home"

export const metadata: Metadata = { title: "Compte démo : trading fictif en temps réel" }

export default function TradingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Compte démo</h1>
        <p className="text-muted-foreground">1 000 $ fictifs, prix réels, frais et slippage simulés. Objectif : apprendre à limiter tes pertes, pas à « gagner ».</p>
      </div>
      <TradingHome />
    </div>
  )
}
