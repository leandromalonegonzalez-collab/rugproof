import type { Candle } from "@/lib/market/types"
import { simulateExit, type EntryChoice, type EntryRound } from "./entry"

/**
 * Teaching correction for « Entrée ou pas ? ».
 * Part 1 reads ONLY the candles visible before the decision (what a trader could know).
 * Part 2 uses the revealed future to say which choice actually paid, and whether the model plan worked.
 * A good reading can still lose: the two parts are shown separately on purpose.
 */

export type Trend = "up" | "down" | "range"

export interface ModelPlan {
  /** Stop below the recent support, with a volatility buffer. */
  slPrice: number
  slPct: number
  tpPrice: number
  tpPct: number
  rr: number
  slWhy: string
  tpWhy: string
}

export interface RoundAnalysis {
  trend: Trend
  /** 0 = at the bottom of the recent range, 1 = at the top. */
  rangePos: number
  atrPct: number
  support: number
  resistance: number
  /** What the chart suggested before the decision. */
  suggested: EntryChoice
  reading: string[]
  plan: ModelPlan
  /** What the revealed future says. */
  best: EntryChoice
  hindsight: string[]
  /** Result of the model plan if one had entered/kept the position. */
  planResult: { exit: "stop-loss" | "take-profit" | "end"; returnPct: number }
}

const fr = (n: number, d = 1) => n.toFixed(d).replace(".", ",")
const sma = (c: Candle[], n: number) => c.slice(-n).reduce((s, x) => s + x.close, 0) / Math.min(n, c.length)

export function atrPct(c: Candle[], n = 14) {
  const slice = c.slice(-n - 1)
  let sum = 0
  for (let i = 1; i < slice.length; i++) {
    const prev = slice[i - 1].close
    const x = slice[i]
    sum += Math.max(x.high - x.low, Math.abs(x.high - prev), Math.abs(x.low - prev)) / prev
  }
  return (sum / Math.max(1, slice.length - 1)) * 100
}

export function trendOf(c: Candle[]): Trend {
  const fast = sma(c, 12)
  const slow = sma(c, 48)
  const price = c[c.length - 1].close
  if (fast > slow * 1.01 && price > slow) return "up"
  if (fast < slow * 0.99 && price < slow) return "down"
  return "range"
}

/** Model SL/TP from the visible structure: stop under support, target at resistance (or 2R if resistance is too close). */
export function modelPlan(past: Candle[]): ModelPlan {
  const price = past[past.length - 1].close
  const recent = past.slice(-24)
  const support = Math.min(...recent.map((x) => x.low))
  const resistance = Math.max(...recent.map((x) => x.high))
  const atr = atrPct(past)

  let slPct = (1 - support / price) * 100 + atr * 0.5
  let slWhy = `juste sous le plus bas des 24 dernières bougies (${fr((1 - support / price) * 100)} % sous le prix), avec une marge d'une demi-volatilité moyenne pour ne pas être sorti par une simple mèche`
  if (slPct < 3) { slPct = Math.max(3, atr * 1.5); slWhy = `à 1,5 fois la volatilité moyenne d'une bougie (le support est trop proche : un stop collé se ferait toucher par le bruit)` }
  if (slPct > 25) { slPct = 25; slWhy = `plafonné à 25 % : le support est trop loin. Si le stop logique est si loin, il vaut mieux réduire la taille ou ne pas entrer` }

  const toRes = (resistance / price - 1) * 100
  let tpPct: number
  let tpWhy: string
  if (toRes >= slPct * 1.5) { tpPct = toRes * 0.97; tpWhy = `juste sous la résistance (le plus haut des 24 dernières bougies, +${fr(toRes)} %) : les vendeurs y reviennent souvent, on sort avant eux` }
  else { tpPct = slPct * 2; tpWhy = toRes > 0.5 ? `à 2 fois le risque : la résistance (+${fr(toRes)} %) est trop proche pour valoir le risque pris, donc on vise au-delà` : `à 2 fois le risque : le prix est déjà sur ses plus hauts récents, il n'y a pas de résistance visible juste au-dessus` }

  return { slPrice: price * (1 - slPct / 100), slPct, tpPrice: price * (1 + tpPct / 100), tpPct, rr: tpPct / slPct, slWhy, tpWhy }
}

export function analyzeRound(round: EntryRound): RoundAnalysis {
  const { past, future, situation } = round
  const price = past[past.length - 1].close
  const recent = past.slice(-24)
  const support = Math.min(...recent.map((x) => x.low))
  const resistance = Math.max(...recent.map((x) => x.high))
  const rangePos = resistance > support ? (price - support) / (resistance - support) : 0.5
  const trend = trendOf(past)
  const atr = atrPct(past)
  const plan = modelPlan(past)
  const change24 = (price / past[past.length - 25].close - 1) * 100

  const reading: string[] = []
  reading.push(
    trend === "up" ? "Tendance haussière : la moyenne courte (12 bougies) est au-dessus de la longue (48), et le prix aussi. Les acheteurs dominent."
      : trend === "down" ? "Tendance baissière : la moyenne courte (12 bougies) est sous la longue (48), et le prix aussi. Les vendeurs dominent."
        : "Pas de tendance claire : les moyennes 12 et 48 bougies se croisent. Le prix hésite dans un range."
  )
  reading.push(`Sur les 24 dernières bougies : ${change24 >= 0 ? "+" : ""}${fr(change24)} %. Le prix est ${rangePos > 0.75 ? "en haut" : rangePos < 0.25 ? "en bas" : "au milieu"} de son range récent (${Math.round(rangePos * 100)} % entre le plus bas et le plus haut).`)
  reading.push(`Volatilité moyenne : ${fr(atr)} % par bougie. ${atr > 4 ? "C'est très agité : stop plus large, donc position plus petite." : "C'est modéré pour un memecoin."}`)

  let suggested: EntryChoice
  if (situation === "flat") {
    if (trend === "up" && rangePos < 0.75 && plan.rr >= 1.5) { suggested = "buy"; reading.push(`Lecture : acheter. Tendance favorable, le prix n'est pas au sommet, et le plan offre ${fr(plan.rr)} fois plus de gain potentiel que de risque.`) }
    else if (trend === "up" && rangePos >= 0.75) { suggested = "wait"; reading.push("Lecture : attendre. La tendance est bonne mais le prix est déjà en haut du range : acheter ici, c'est acheter après la hausse (FOMO). Mieux vaut attendre un repli vers le support.") }
    else if (trend === "down") { suggested = "wait"; reading.push("Lecture : attendre. Acheter dans une tendance baissière, c'est « attraper un couteau qui tombe ». On attend qu'un plus bas tienne et que la tendance se retourne.") }
    else { suggested = "wait"; reading.push(plan.rr < 1.5 ? "Lecture : attendre. Le risque jusqu'au stop logique est trop grand par rapport au gain visible." : "Lecture : attendre. Sans tendance, il n'y a pas d'avantage clair. Pas de signal, pas de trade.") }
  } else {
    const pnl = round.holdingEntry ? (price / round.holdingEntry - 1) * 100 : 0
    if (trend === "down" && rangePos < 0.35) { suggested = "sell"; reading.push(`Lecture : vendre. La tendance s'est retournée à la baisse et le prix approche du support. Ta position est à ${pnl >= 0 ? "+" : ""}${fr(pnl)} %. Espérer que « ça remonte » n'est pas un plan.`) }
    else if (trend === "up") { suggested = "hold"; reading.push(`Lecture : garder, mais avec un stop. La tendance est encore haussière, il n'y a pas de raison de couper. On remonte le stop sous le support pour protéger le gain.`) }
    else { suggested = pnl > 0 ? "sell" : "hold"; reading.push(pnl > 0 ? "Lecture : vendre (ou alléger). La tendance s'essouffle et tu es en gain. Encaisser une partie évite de rendre tout le gain." : "Lecture : garder seulement avec un stop sous le support. Si le support casse, la sortie est automatique.") }
  }

  const sim = simulateExit(price, future, plan.slPct, plan.tpPct)
  const planReturn = (sim.price / price - 1) * 100
  const last = future[future.length - 1].close
  const marketPct = (last / price - 1) * 100
  // Below ±2 % without SL/TP touched, the move is noise: staying out (or keeping) was as good.
  const flatMove = sim.exit === "end" && Math.abs(planReturn) < 2
  const exposedWins = planReturn > 0 && !flatMove
  const best: EntryChoice = situation === "flat" ? (exposedWins ? "buy" : "wait") : (exposedWins || flatMove ? "hold" : "sell")

  const hindsight: string[] = []
  const label = { buy: "acheter", wait: "attendre", hold: "garder", sell: "vendre" } as const
  hindsight.push(flatMove
    ? `Le prix n'a presque pas bougé (${planReturn >= 0 ? "+" : ""}${fr(planReturn)} %) : ${situation === "flat" ? "attendre était aussi bien qu'acheter, sans prendre de risque" : "garder ou vendre revenait au même"}.`
    : `La bonne réponse cette fois : ${label[best]}.`)
  if (sim.exit === "take-profit") hindsight.push(`Avec le plan modèle, le take-profit (+${fr(plan.tpPct)} %) aurait été touché après ${sim.index + 1} bougie${sim.index ? "s" : ""}.`)
  else if (sim.exit === "stop-loss") hindsight.push(`Avec le plan modèle, le stop (−${fr(plan.slPct)} %) aurait été touché après ${sim.index + 1} bougie${sim.index ? "s" : ""} : perte limitée, comme prévu.`)
  else hindsight.push(`Avec le plan modèle, ni le stop ni l'objectif n'auraient été touchés : sortie en fin de fenêtre à ${planReturn >= 0 ? "+" : ""}${fr(planReturn)} %.`)
  if (flatMove) hindsight.push("Retiens le raisonnement plutôt que le résultat : sur un si petit mouvement, c'est le hasard qui décide.")
  else if (suggested !== best) hindsight.push("La lecture du graphique et le résultat ne concordent pas ici. C'est normal : une bonne décision peut perdre, et une mauvaise peut gagner. Ce qui compte, c'est de répéter des décisions avec un avantage et un risque limité.")
  else hindsight.push("La lecture du graphique et le résultat concordent. Retiens surtout le raisonnement, pas le gain.")
  if (Math.abs(marketPct) > 0) hindsight.push(`Sur toute la suite, le marché a fait ${marketPct >= 0 ? "+" : ""}${fr(marketPct)} %.`)

  return { trend, rangePos, atrPct: atr, support, resistance, suggested, reading, plan, best, hindsight, planResult: { exit: sim.exit, returnPct: planReturn } }
}
