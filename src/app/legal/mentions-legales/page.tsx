import type { Metadata } from "next"
import { TodoJuriste } from "@/components/layout/todo-legal"

export const metadata: Metadata = { title: "Mentions légales" }

export default function Page() {
  return (
    <article className="space-y-4">
      <h1>Mentions légales</h1>
      <p className="text-sm text-muted-foreground">Dernière mise à jour : 14 décembre 2026</p>
      <h2>Éditeur du site</h2>
      <TodoJuriste>Compléter : nom ou raison sociale, forme juridique, capital, adresse du siège, SIREN/RCS, numéro de TVA, e-mail et téléphone de contact, directeur de la publication (obligatoire, loi n° 2004-575 du 21 juin 2004, art. 6).</TodoJuriste>
      <ul>
        <li>Éditeur : [NOM / RAISON SOCIALE]</li>
        <li>Adresse : [ADRESSE]</li>
        <li>Contact : [E-MAIL]</li>
        <li>Directeur de la publication : [NOM]</li>
      </ul>
      <h2>Hébergement</h2>
      <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis · vercel.com.</p>
      <TodoJuriste>Vérifier l&apos;adresse de l&apos;hébergeur à la date de mise en ligne, et ajouter le sous-traitant de base de données (Supabase) si les comptes en ligne sont activés.</TodoJuriste>
      <h2>Nature du service</h2>
      <p>Rugproof est un service <strong>éducatif</strong>. Il ne fournit aucun service sur actifs numériques (pas de conservation, d&apos;achat, de vente, d&apos;échange ni de conseil en investissement), ne connecte aucun wallet et ne réalise aucune transaction réelle. Le compte démo utilise exclusivement de l&apos;argent fictif. Le site ne contient aucun lien d&apos;affiliation vers une plateforme d&apos;échange.</p>
      <TodoJuriste>Confirmer que l&apos;activité ne relève pas du statut de PSAN / prestataire MiCA ni du conseil en investissement financier (CIF), et que les contenus respectent les règles AMF sur la promotion des crypto-actifs.</TodoJuriste>
      <h2>Données de marché et graphiques</h2>
      <p>Prix et données de marché : DexScreener et GeckoTerminal, affichés à titre indicatif, sans garantie d&apos;exactitude ni de disponibilité. Graphiques : TradingView Lightweight Charts™ (licence Apache 2.0), © TradingView, Inc.</p>
      <h2>Propriété intellectuelle</h2>
      <p>Les contenus pédagogiques, textes, schémas, le nom et le logo Rugproof sont protégés. Toute reproduction sans autorisation est interdite. Les noms de tokens cités appartiennent à leurs auteurs respectifs et sont mentionnés à titre d&apos;illustration uniquement, sans recommandation.</p>
    </article>
  )
}
