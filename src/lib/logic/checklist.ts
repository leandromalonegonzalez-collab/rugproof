export type CheckValue = "ok" | "ko" | "unknown"

export interface CheckItem { id: string; label: string; ok: string; ko: string; how: string; critical: boolean }

export const CHECKLIST: CheckItem[] = [
  { id: "contract", critical: true, label: "Adresse du contrat vérifiée", ok: "Tu as l'adresse depuis une source fiable (site/compte officiel ancien), pas depuis un DM ou un commentaire.", ko: "Adresse trouvée dans un DM, un commentaire ou une recherche par nom.", how: "Compare l'adresse caractère par caractère avec la source officielle. Le nom et le logo se copient." },
  { id: "mint", critical: true, label: "Mint authority révoquée", ok: "Personne ne peut créer de nouveaux tokens.", ko: "Le dev peut créer des tokens à l'infini et les vendre.", how: "Sur Solana : page du token sur un explorateur (champ « Mint Authority ») ou un outil de vérification de token." },
  { id: "freeze", critical: true, label: "Freeze authority révoquée", ok: "Personne ne peut geler tes tokens.", ko: "Le dev peut geler ton wallet : tu ne pourras plus vendre (honeypot).", how: "Même endroit que la mint authority (champ « Freeze Authority »)." },
  { id: "liquidity", critical: true, label: "Liquidité brûlée ou lockée longtemps", ok: "LP brûlés ou lock de plusieurs mois.", ko: "Liquidité retirable, ou lock de quelques jours seulement.", how: "Les fiches DexScreener/GeckoTerminal et les outils de vérification indiquent souvent l'état des LP." },
  { id: "holders", critical: true, label: "Top holders raisonnables", ok: "Top 10 (hors pool et contrats connus) sous ~20-30 % de la supply.", ko: "Quelques wallets (ou le dev) détiennent une énorme part.", how: "Onglet « Holders » sur la fiche ou l'explorateur. Exclus l'adresse du pool de liquidité." },
  { id: "bundles", critical: true, label: "Pas de bundles / snipers massifs", ok: "Lancement sans achats groupés suspects.", ko: "Plusieurs wallets ont acheté dans le même bloc au lancement, souvent liés au dev.", how: "Outils d'analyse de lancement ou de bundles ; regarde les premières transactions du pool." },
  { id: "age", critical: false, label: "Âge du pool suffisant", ok: "Le pool existe depuis plusieurs heures/jours, sans rug.", ko: "Pool créé il y a quelques minutes.", how: "Champ « Pair created » sur la fiche DexScreener." },
  { id: "volume", critical: false, label: "Volume cohérent avec les holders", ok: "Volume et nombre de holders/transactions crédibles.", ko: "Volume énorme, très peu de holders : possible wash trading.", how: "Compare volume 24 h, nombre de transactions, nombre de holders." },
  { id: "sellable", critical: true, label: "Des ventes passent", ok: "Tu vois des ventes de wallets variés dans l'historique.", ko: "Uniquement des achats : possible honeypot.", how: "Onglet transactions de la fiche : cherche des ventes (sells)." },
  { id: "socials", critical: false, label: "Réseaux sociaux réels", ok: "Comptes anciens, communauté organique, pas de promesses de gain.", ko: "Comptes créés hier, bots, « x100 garanti », pression pour acheter vite.", how: "Regarde la date de création des comptes et le ton des messages." },
]

export function verdict(values: Record<string, CheckValue | undefined>) {
  const answered = CHECKLIST.filter((c) => values[c.id])
  const red = CHECKLIST.filter((c) => values[c.id] === "ko")
  const unknown = CHECKLIST.filter((c) => !values[c.id] || values[c.id] === "unknown")
  const criticalRed = red.filter((c) => c.critical)
  let level: "stop" | "wait" | "pass" | "incomplete"
  if (criticalRed.length > 0 || red.length >= 2) level = "stop"
  else if (answered.length < CHECKLIST.length) level = "incomplete"
  else if (red.length > 0 || unknown.length > 0) level = "wait"
  else level = "pass"
  return { level, red, unknown, answered: answered.length }
}
