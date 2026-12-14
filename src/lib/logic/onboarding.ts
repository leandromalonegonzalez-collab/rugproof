import type { Level } from "./levels"

export type RiskProfile = "prudent" | "equilibre" | "aventureux"

export interface Option { id: string; label: string; exp?: number; know?: number; risk?: number; flag?: "rich-quick" | "lost-money" | "scammed" | "unsure-scam" }
export interface Question { id: string; title: string; hint?: string; options: Option[]; kind: "profile" | "quiz" }

export const QUESTIONS: Question[] = [
  { id: "experience", kind: "profile", title: "Ton expérience du trading ?", options: [
    { id: "none", label: "Jamais tradé quoi que ce soit", exp: 0 },
    { id: "some", label: "Quelques achats (actions, ETF, crypto sur une appli)", exp: 1 },
    { id: "regular", label: "Je trade régulièrement depuis plus de 6 mois", exp: 2 },
    { id: "advanced", label: "Je trade avec un plan, un journal et des stats", exp: 3 },
  ] },
  { id: "crypto", kind: "profile", title: "Ta connaissance de la crypto ?", options: [
    { id: "none", label: "Je découvre", know: 0 },
    { id: "cex", label: "J'ai déjà acheté sur une plateforme (CEX)", know: 1 },
    { id: "dex", label: "J'utilise un wallet et des DEX", know: 2 },
    { id: "onchain", label: "Je lis des explorateurs on-chain et des contrats", know: 3 },
  ] },
  { id: "seed", kind: "quiz", title: "Un « support » Telegram te demande ta seed phrase pour débloquer ton wallet. Tu fais quoi ?", options: [
    { id: "give", label: "Je la donne, c'est le support officiel", know: 0 },
    { id: "partial", label: "Je donne seulement les 6 premiers mots", know: 0 },
    { id: "refuse", label: "Je refuse et je bloque : personne de légitime ne la demande jamais", know: 2 },
    { id: "unsure", label: "Je ne sais pas ce qu'est une seed phrase", know: 0 },
  ] },
  { id: "mcap", kind: "quiz", title: "Un token vaut 0,001 $ avec 1 milliard d'unités en circulation. Sa market cap ?", options: [
    { id: "a", label: "1 000 $", know: 0 },
    { id: "b", label: "1 000 000 $", know: 2 },
    { id: "c", label: "0,001 $ : c'est le prix", know: 0 },
    { id: "d", label: "Je ne sais pas", know: 0 },
  ] },
  { id: "stoploss", kind: "quiz", title: "À quoi sert un stop-loss ?", options: [
    { id: "a", label: "À acheter automatiquement quand le prix monte", know: 0 },
    { id: "b", label: "À limiter ta perte en sortant à un prix défini à l'avance", know: 2 },
    { id: "c", label: "À garantir un gain", know: 0 },
    { id: "d", label: "Je ne sais pas", know: 0 },
  ] },
  { id: "drawdown", kind: "profile", title: "Ta position perd 30 % en une heure. Ta réaction ?", options: [
    { id: "panic", label: "Je vends tout en panique", risk: 1 },
    { id: "hope", label: "J'attends que ça remonte, sans plan", risk: 3 },
    { id: "plan", label: "Mon stop-loss était déjà placé, il a fait le travail", risk: 0 },
    { id: "average", label: "J'en rachète pour faire baisser mon prix moyen", risk: 3 },
  ] },
  { id: "exposure", kind: "profile", title: "Un jour, quelle part de ton épargne serais-tu prêt·e à mettre sur des memecoins ?", options: [
    { id: "zero", label: "Aucune, je veux juste comprendre", risk: 0 },
    { id: "tiny", label: "Moins de 5 %, de l'argent que je peux perdre", risk: 1 },
    { id: "mid", label: "Entre 5 et 20 %", risk: 2 },
    { id: "high", label: "Plus de 20 %", risk: 3 },
  ] },
  { id: "time", kind: "profile", title: "Combien de temps par semaine pour apprendre ?", options: [
    { id: "lt1", label: "Moins d'1 h" },
    { id: "1to3", label: "1 à 3 h" },
    { id: "3to7", label: "3 à 7 h" },
    { id: "gt7", label: "Plus de 7 h" },
  ] },
  { id: "goal", kind: "profile", title: "Ton objectif principal ?", options: [
    { id: "understand", label: "Comprendre comment ça marche" },
    { id: "protect", label: "Ne plus me faire arnaquer" },
    { id: "prepare", label: "Me préparer avant de trader pour de vrai" },
    { id: "rich", label: "Je veux devenir riche vite", risk: 3, flag: "rich-quick" },
  ] },
  { id: "lost", kind: "profile", title: "As-tu déjà perdu de l'argent en trading ou en crypto ?", options: [
    { id: "no", label: "Non" },
    { id: "little", label: "Un peu", flag: "lost-money" },
    { id: "lot", label: "Oui, une somme qui m'a fait mal", flag: "lost-money" },
  ] },
  { id: "scam", kind: "profile", title: "T'es-tu déjà fait arnaquer (rug, faux site, faux support…) ?", options: [
    { id: "no", label: "Non" },
    { id: "unsure", label: "Je ne suis pas sûr·e", flag: "unsure-scam" },
    { id: "yes", label: "Oui", flag: "scammed" },
  ] },
]

export type Answers = Record<string, string>

export interface OnboardingResult {
  level: Level
  riskProfile: RiskProfile
  score: { experience: number; knowledge: number; risk: number }
  flags: string[]
  path: { title: string; href: string; why: string }[]
  messages: string[]
}

export function scoreOnboarding(answers: Answers): OnboardingResult {
  let experience = 0, knowledge = 0, risk = 0
  const flags = new Set<string>()
  for (const q of QUESTIONS) {
    const opt = q.options.find((o) => o.id === answers[q.id])
    if (!opt) continue
    experience += opt.exp ?? 0
    knowledge += opt.know ?? 0
    risk += opt.risk ?? 0
    if (opt.flag) flags.add(opt.flag)
  }
  // experience 0..3, crypto knowledge 0..3, quiz 0..6 → total 0..12
  const total = experience + knowledge
  let level: Level = total >= 10 ? "expert" : total >= 6 ? "intermediaire" : "debutant"
  // Safety rule: anyone who fails the seed phrase question starts at Débutant.
  if (answers.seed && answers.seed !== "refuse") level = "debutant"

  const riskProfile: RiskProfile = risk >= 6 ? "aventureux" : risk >= 3 ? "equilibre" : "prudent"

  const messages: string[] = []
  if (flags.has("rich-quick"))
    messages.push(
      "Tu as coché « devenir riche vite ». On va être direct : c'est exactement l'état d'esprit que visent les arnaqueurs. Sur les memecoins, la majorité des gens perdent de l'argent, et les gains spectaculaires que tu vois sur les réseaux sont l'exception (souvent mise en scène). Ici, l'objectif est d'apprendre à comprendre et à limiter tes pertes."
    )
  if (flags.has("scammed") || flags.has("unsure-scam"))
    messages.push("Tu n'es pas seul·e : les arnaques crypto sont conçues par des pros pour piéger tout le monde. On commence par le module anti-arnaques pour que ça ne se reproduise pas.")
  if (flags.has("lost-money"))
    messages.push("Perdre de l'argent fait partie de l'expérience de presque tous les traders. On va travailler la taille de position et le stop-loss pour que chaque perte reste petite.")
  if (riskProfile === "aventureux")
    messages.push("Ton profil de risque est élevé. Les garde-fous du compte démo (alerte > 10 % du capital, stop-loss obligatoire conseillé) vont t'être utiles.")

  const path: OnboardingResult["path"] = [
    { title: "Module anti-arnaques", href: "/formation/debutant/anti-arnaques", why: "Obligatoire pour tout le monde, quel que soit ton niveau." },
  ]
  if (level === "debutant") {
    path.push({ title: "Bases de la crypto", href: "/formation/debutant", why: "Wallet, seed phrase, CEX/DEX, market cap, liquidité." })
    path.push({ title: "Jeu « Scam ou pas ? »", href: "/jeux/scam-ou-pas", why: "Entraîne ton œil à repérer les pièges." })
  } else if (level === "intermediaire") {
    path.push({ title: "Analyse technique & plan de trade", href: "/formation/intermediaire", why: "Bougies, supports, stop-loss, ratio risque/rendement." })
    path.push({ title: "Jeu « Calcul de position »", href: "/jeux/calcul-position", why: "Risquer 1 % de ton capital, pas plus." })
  } else {
    path.push({ title: "Analyse on-chain & statistiques", href: "/formation/expert", why: "Holders, snipers, bonding curves, expectancy." })
    path.push({ title: "Jeu « Entrée ou pas ? »", href: "/jeux/entree-ou-pas", why: "Teste ta discipline sur de vrais graphiques." })
  }
  path.push({ title: "Compte démo", href: "/trading", why: "Pratique en argent fictif avec un journal de trade." })

  return { level, riskProfile, score: { experience, knowledge, risk }, flags: [...flags], path, messages }
}
