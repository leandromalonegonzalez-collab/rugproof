import type { Metadata } from "next"
import { TodoJuriste } from "@/components/layout/todo-legal"
import { RISK_WARNING } from "@/components/layout/risk-banner"

export const metadata: Metadata = { title: "Conditions générales d'utilisation" }

export default function Page() {
  return (
    <article className="space-y-4">
      <h1>Conditions générales d&apos;utilisation</h1>
      <p className="text-sm text-muted-foreground">Dernière mise à jour : 14 décembre 2026</p>
      <TodoJuriste>Faire relire l&apos;ensemble des CGU (droit applicable, juridiction, limitation de responsabilité, âge minimum, médiation de la consommation si une offre payante est ajoutée).</TodoJuriste>
      <h2>1. Objet</h2>
      <p>Les présentes conditions encadrent l&apos;utilisation de Rugproof, un service gratuit d&apos;éducation aux memecoins et à la gestion du risque : leçons, quiz, lexique, mini-jeux et compte de trading démo en argent fictif.</p>
      <h2>2. Aucun conseil, aucune transaction réelle</h2>
      <ul>
        <li>Les contenus sont pédagogiques et généraux. Ils ne constituent ni un conseil en investissement, ni une recommandation d&apos;acheter ou de vendre un actif.</li>
        <li>Rugproof ne demande jamais de clé privée ni de phrase de récupération, ne connecte aucun wallet et n&apos;exécute aucune transaction réelle.</li>
        <li>Les résultats obtenus sur le compte démo ne préjugent en rien de résultats réels : les frais, le slippage et la liquidité sont simulés de façon simplifiée.</li>
        <li>{RISK_WARNING}</li>
      </ul>
      <h2>3. Accès et compte</h2>
      <p>Le service est accessible sans compte (mode invité, données stockées dans ton navigateur). La création d&apos;un compte est optionnelle et sert uniquement à synchroniser ta progression. Tu es responsable de la confidentialité de tes identifiants.</p>
      <TodoJuriste>Définir l&apos;âge minimum d&apos;utilisation (recommandation : 18 ans, compte tenu du sujet).</TodoJuriste>
      <h2>4. Comportements interdits</h2>
      <p>Il est interdit d&apos;utiliser le service pour promouvoir un token, publier des liens frauduleux, usurper l&apos;identité de Rugproof, ou perturber le fonctionnement du site (scraping massif, attaques).</p>
      <h2>5. Disponibilité et données de marché</h2>
      <p>Le service est fourni « en l&apos;état ». Les données de marché proviennent de services tiers et peuvent être inexactes, retardées ou indisponibles.</p>
      <h2>6. Responsabilité</h2>
      <p>Rugproof ne saurait être tenu responsable des décisions d&apos;investissement que tu prends en dehors du service, ni des pertes qui pourraient en résulter.</p>
      <h2>7. Modification et résiliation</h2>
      <p>Tu peux cesser d&apos;utiliser le service à tout moment et supprimer tes données depuis ton profil. Les CGU peuvent évoluer ; la date de mise à jour figure en haut de page.</p>
      <h2>8. Droit applicable</h2>
      <p>Droit français. [Juridiction compétente à préciser.]</p>
    </article>
  )
}
