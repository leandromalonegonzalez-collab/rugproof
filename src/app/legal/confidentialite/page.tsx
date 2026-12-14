import type { Metadata } from "next"
import { TodoJuriste } from "@/components/layout/todo-legal"

export const metadata: Metadata = { title: "Politique de confidentialité" }

export default function Page() {
  return (
    <article className="space-y-4">
      <h1>Politique de confidentialité</h1>
      <p className="text-sm text-muted-foreground">Dernière mise à jour : 14 décembre 2026 · Conforme à l&apos;esprit du RGPD : minimisation des données.</p>
      <TodoJuriste>Compléter l&apos;identité du responsable de traitement et son contact, vérifier les durées de conservation et la liste des sous-traitants, et indiquer les garanties de transfert hors UE (Vercel, Supabase selon la région choisie).</TodoJuriste>
      <h2>Ce que nous collectons</h2>
      <ul>
        <li><strong>Mode invité (par défaut)</strong> : ta progression (leçons, XP, scores, compte démo fictif) est stockée <em>uniquement dans ton navigateur</em> (localStorage). Nous n&apos;y avons pas accès.</li>
        <li><strong>Compte optionnel</strong> : adresse e-mail (ou identifiant Google), pseudo, progression et compte démo fictif, pour synchroniser tes appareils. Base de données : Supabase.</li>
        <li><strong>Classement entre amis (opt-in)</strong> : ton pseudo et ton XP de la semaine, visibles uniquement par les amis que tu as ajoutés, si tu l&apos;actives.</li>
        <li><strong>Jamais</strong> : clé privée, phrase de récupération, adresse de wallet, données bancaires.</li>
      </ul>
      <h2>Finalités et bases légales</h2>
      <ul>
        <li>Fournir le service et synchroniser ta progression : exécution du contrat (CGU).</li>
        <li>Classement entre amis : consentement (désactivable à tout moment).</li>
        <li>Sécurité du service (journaux techniques de l&apos;hébergeur) : intérêt légitime.</li>
      </ul>
      <h2>Cookies</h2>
      <p>Uniquement des cookies strictement nécessaires à la connexion si tu crées un compte. Aucun cookie publicitaire ni de mesure d&apos;audience tierce. Ces cookies sont exemptés de consentement.</p>
      <h2>Données de marché</h2>
      <p>Les prix sont récupérés par nos serveurs auprès de DexScreener et GeckoTerminal. Aucune donnée personnelle ne leur est transmise.</p>
      <h2>Durée de conservation</h2>
      <p>Données de compte : jusqu&apos;à suppression du compte, ou 3 ans d&apos;inactivité. Données locales : jusqu&apos;à ce que tu les effaces (profil → « Effacer mes données ») ou vides ton navigateur.</p>
      <h2>Tes droits</h2>
      <p>Accès, rectification, effacement, portabilité, opposition et limitation. Depuis ton profil, tu peux exporter tes données (JSON) et les effacer. Pour toute demande : [E-MAIL DE CONTACT]. Tu peux aussi saisir la CNIL (cnil.fr).</p>
    </article>
  )
}
