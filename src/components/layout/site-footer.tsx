import Link from "next/link"
import { Logo } from "@/components/brand/logo"
import { RISK_WARNING } from "./risk-banner"

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-surface/50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">
            Apprends le memecoin sans te faire rug. Formation et simulation en argent 100 % fictif : aucune transaction réelle,
            aucun wallet connecté, aucune clé privée demandée.
          </p>
        </div>
        <nav aria-label="Liens produit" className="space-y-2 text-sm">
          <p className="font-semibold">Produit</p>
          <ul className="space-y-1 text-muted-foreground">
            <li><Link href="/formation" className="hover:text-foreground">Formation</Link></li>
            <li><Link href="/jeux" className="hover:text-foreground">Mini-jeux</Link></li>
            <li><Link href="/trading" className="hover:text-foreground">Compte démo</Link></li>
            <li><Link href="/lexique" className="hover:text-foreground">Lexique</Link></li>
          </ul>
        </nav>
        <nav aria-label="Liens légaux" className="space-y-2 text-sm">
          <p className="font-semibold">Légal</p>
          <ul className="space-y-1 text-muted-foreground">
            <li><Link href="/legal/mentions-legales" className="hover:text-foreground">Mentions légales</Link></li>
            <li><Link href="/legal/cgu" className="hover:text-foreground">CGU</Link></li>
            <li><Link href="/legal/confidentialite" className="hover:text-foreground">Confidentialité (RGPD)</Link></li>
            <li><Link href="/legal/risques" className="hover:text-foreground">Avertissement sur les risques</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t px-4 py-4 text-center text-xs text-muted-foreground">
        <p>{RISK_WARNING}</p>
        <p className="mt-1">Graphiques : <a className="underline" href="https://www.tradingview.com/" target="_blank" rel="noopener noreferrer">TradingView Lightweight Charts™</a> · Données de marché : DexScreener, GeckoTerminal.</p>
      </div>
    </footer>
  )
}
