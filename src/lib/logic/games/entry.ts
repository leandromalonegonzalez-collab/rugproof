import type { Candle } from "@/lib/market/types"

/**
 * « Entrée ou pas ? » — a real historical chart freezes, the player decides, then the future is revealed.
 * Scoring rewards decision quality AND risk management, not just the outcome.
 */
export type EntryChoice = "buy" | "wait" | "hold" | "sell"
export type Situation = "flat" | "holding"

export interface EntryRound {
  seriesIndex: number
  symbol: string
  interval: number
  past: Candle[]
  future: Candle[]
  situation: Situation
  /** Entry price of the existing position when situation = holding. */
  holdingEntry: number | null
}

export const PAST = 72
export const FUTURE = 24

export function makeRound(series: { symbol: string; interval: number; candles: Candle[] }[], rand: () => number): EntryRound {
  const seriesIndex = Math.floor(rand() * series.length)
  const s = series[seriesIndex]
  const maxCut = s.candles.length - FUTURE
  const cut = PAST + Math.floor(rand() * Math.max(1, maxCut - PAST))
  const past = s.candles.slice(cut - PAST, cut)
  const future = s.candles.slice(cut, cut + FUTURE)
  const situation: Situation = rand() < 0.35 ? "holding" : "flat"
  const holdingEntry = situation === "holding" ? past[Math.floor(PAST * 0.6)].close : null
  return { seriesIndex, symbol: s.symbol, interval: s.interval, past, future, situation, holdingEntry }
}

export interface Plan { choice: EntryChoice; slPct: number | null; tpPct: number | null }

export interface EntryOutcome {
  /** Return of the decision in % (0 when no exposure). */
  returnPct: number
  exit: "stop-loss" | "take-profit" | "end" | "none"
  exitIndex: number | null
  /** Price change over the revealed window (close to close), for feedback. */
  marketPct: number
  /** Worst drop below the decision price during the window. */
  maxDrawdownPct: number
  maxRunupPct: number
  riskScore: number
  decisionScore: number
  score: number
  feedback: string[]
}

/** Walk the future candles with SL/TP. When both are touched in the same candle, assume the stop first (conservative). */
export function simulateExit(entry: number, future: Candle[], slPct: number | null, tpPct: number | null) {
  const sl = slPct ? entry * (1 - slPct / 100) : null
  const tp = tpPct ? entry * (1 + tpPct / 100) : null
  for (let i = 0; i < future.length; i++) {
    const c = future[i]
    if (sl != null && c.low <= sl) return { exit: "stop-loss" as const, price: sl, index: i }
    if (tp != null && c.high >= tp) return { exit: "take-profit" as const, price: tp, index: i }
  }
  return { exit: "end" as const, price: future[future.length - 1].close, index: future.length - 1 }
}

export function evaluateEntry(round: EntryRound, plan: Plan): EntryOutcome {
  const price = round.past[round.past.length - 1].close
  const last = round.future[round.future.length - 1].close
  const marketPct = (last / price - 1) * 100
  const minLow = Math.min(...round.future.map((c) => c.low))
  const maxHigh = Math.max(...round.future.map((c) => c.high))
  const maxDrawdownPct = Math.max(0, (1 - minLow / price) * 100)
  const maxRunupPct = Math.max(0, (maxHigh / price - 1) * 100)
  const feedback: string[] = []
  const exposed = plan.choice === "buy" || plan.choice === "hold"

  // --- risk part (40 pts): only meaningful when exposed
  let riskScore = 40
  if (exposed) {
    riskScore = 0
    if (plan.slPct != null && plan.slPct > 0) {
      riskScore += 20
      if (plan.slPct >= 3 && plan.slPct <= 25) riskScore += 10
      else feedback.push(plan.slPct < 3 ? "Stop très serré : sur un memecoin, le bruit normal risque de te sortir pour rien." : "Stop très large : une perte de plus de 25 % est dure à rattraper (il faut +33 % pour revenir).")
      if (plan.tpPct != null && plan.tpPct / plan.slPct >= 1.5) riskScore += 10
      else feedback.push("Ratio risque/rendement inférieur à 1,5 : même avec raison souvent, ça finit par coûter.")
    } else {
      feedback.push("Aucun stop-loss : tu ne savais pas où sortir si ça tournait mal. C'est la cause n°1 des comptes détruits.")
    }
  } else {
    feedback.push(plan.choice === "sell" ? "Sortir est une décision de gestion du risque : tu n'as plus d'exposition." : "Attendre ne coûte rien : pas de trade, pas de perte.")
  }

  // --- decision part (60 pts)
  let decisionScore = 0
  let returnPct = 0
  let exit: EntryOutcome["exit"] = "none"
  let exitIndex: number | null = null
  if (exposed) {
    const sim = simulateExit(price, round.future, plan.slPct, plan.tpPct)
    exit = sim.exit
    exitIndex = sim.index
    returnPct = (sim.price / price - 1) * 100
    if (round.situation === "holding" && round.holdingEntry) feedback.push(`Ta position était à ${((price / round.holdingEntry - 1) * 100).toFixed(1).replace(".", ",")} % au moment de décider.`)
    if (returnPct > 0 && returnPct < 2 && sim.exit === "end") { decisionScore = 45; feedback.push("Gain minime : tu as pris un risque pour presque rien. Sans signal clair, attendre aurait fait pareil.") }
    else if (returnPct > 0) { decisionScore = 60; feedback.push(sim.exit === "take-profit" ? "Take-profit touché : plan respecté." : "Décision gagnante sur cette fenêtre.") }
    else if (sim.exit === "stop-loss") { decisionScore = 35; feedback.push("Stop touché : perte limitée comme prévu. C'est une « bonne perte ».") }
    else if (returnPct > -10) { decisionScore = 25; feedback.push("Petite perte sans stop déclenché.") }
    else feedback.push(`Perte de ${Math.abs(returnPct).toFixed(1).replace(".", ",")} % : sans plan de sortie, la chute n'avait pas de limite.`)
  } else if (plan.choice === "wait" || plan.choice === "sell") {
    if (maxDrawdownPct >= 8 || marketPct < 3) { decisionScore = 60; feedback.push(maxDrawdownPct >= 8 ? `Bien vu : le prix a ensuite chuté jusqu'à −${maxDrawdownPct.toFixed(1).replace(".", ",")} %.` : "Le prix n'a rien fait d'intéressant : rester dehors était raisonnable.") }
    else { decisionScore = 30; feedback.push(`Le prix a monté de ${marketPct.toFixed(1).replace(".", ",")} %. Opportunité manquée, mais rater un trade ne coûte jamais d'argent.`) }
  }

  const score = Math.round(riskScore + decisionScore)
  return { returnPct, exit, exitIndex, marketPct, maxDrawdownPct, maxRunupPct, riskScore, decisionScore, score, feedback }
}
