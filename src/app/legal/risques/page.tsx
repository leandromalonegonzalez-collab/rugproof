import type { Metadata } from "next"
import { RiskBanner } from "@/components/layout/risk-banner"
import { TodoJuriste } from "@/components/layout/todo-legal"

export const metadata: Metadata = { title: "Avertissement sur les risques" }

export default function Page() {
  return (
    <article className="space-y-4">
      <h1>Avertissement sur les risques</h1>
      <RiskBanner />
      <h2>Les memecoins sont parmi les actifs les plus risqués qui existent</h2>
      <ul>
        <li><strong>Perte totale possible</strong> : une grande partie des memecoins perdent l&apos;essentiel ou la totalité de leur valeur, parfois en quelques minutes.</li>
        <li><strong>Arnaques fréquentes</strong> : rug pulls, honeypots, pump &amp; dump, faux airdrops, drainers, faux supports.</li>
        <li><strong>Volatilité extrême</strong> : des variations de 50 % en une heure sont courantes.</li>
        <li><strong>Liquidité faible</strong> : tu peux ne pas pouvoir vendre au prix affiché, voire ne pas pouvoir vendre du tout.</li>
        <li><strong>Aucune protection</strong> : pas de garantie des dépôts, pas de recours en cas de transaction erronée ou de vol. Une transaction blockchain est irréversible.</li>
        <li><strong>Risque réglementaire et fiscal</strong> : les plus-values sont imposables en France ; la réglementation évolue.</li>
      </ul>
      <h2>Ce que Rugproof est, et n&apos;est pas</h2>
      <p>Rugproof t&apos;apprend à <strong>comprendre</strong> ces marchés et à <strong>limiter tes pertes</strong>. Ce n&apos;est pas une méthode pour gagner, ni un conseil en investissement. Les performances du compte démo, en argent fictif, ne reflètent pas des conditions réelles (exécution, frais, émotions).</p>
      <p>N&apos;investis jamais de l&apos;argent emprunté, ton épargne de précaution, ou une somme dont la perte affecterait ta vie quotidienne.</p>
      <TodoJuriste>Faire valider la formulation de cet avertissement au regard des recommandations de l&apos;AMF sur les crypto-actifs.</TodoJuriste>
      <h2>Besoin d&apos;aide ?</h2>
      <p>Si le trading prend trop de place dans ta vie ou si tu as perdu plus que tu ne peux te le permettre, parles-en. Joueurs Info Service : 09 74 75 13 13 (appel non surtaxé), joueurs-info-service.fr.</p>
      <TodoJuriste>Vérifier que ce numéro et ce service d&apos;aide sont toujours à jour.</TodoJuriste>
    </article>
  )
}
