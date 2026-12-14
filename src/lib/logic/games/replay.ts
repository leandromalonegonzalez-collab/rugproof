import type { Candle } from "@/lib/market/types"

/** Discipline score for a replay session: rewards stops, small size and low drawdown, barely the PnL. */
export function scoreReplay(args: { trades: number; withStop: number; maxDrawdownPct: number; maxSizePct: number; pnlPct: number }) {
  const { trades, withStop, maxDrawdownPct, maxSizePct, pnlPct } = args
  if (trades === 0) return { score: 40, notes: ["Aucun trade : aucune perte. Mais l'exercice consiste à pratiquer un plan, essaie au moins une entrée avec stop."] }
  const notes: string[] = []
  const stopShare = withStop / trades
  let score = Math.round(stopShare * 40)
  if (stopShare < 1) notes.push(`${trades - withStop} trade(s) sans stop-loss.`)
  if (maxSizePct <= 10) score += 20
  else notes.push(`Ta plus grosse position faisait ${maxSizePct.toFixed(0)} % du capital (> 10 %).`)
  if (maxDrawdownPct <= 10) score += 25
  else if (maxDrawdownPct <= 20) { score += 10; notes.push(`Drawdown de ${maxDrawdownPct.toFixed(1)} % : contrôlable, mais attention.`) }
  else notes.push(`Drawdown de ${maxDrawdownPct.toFixed(1)} % : trop de risque pris.`)
  score += pnlPct > 0 ? 15 : pnlPct > -3 ? 8 : 0
  if (!notes.length) notes.push("Session propre : stops systématiques, tailles raisonnables, drawdown maîtrisé.")
  return { score: Math.min(100, score), notes }
}

/** Speeds (ms per candle). */
export const REPLAY_SPEEDS = [{ label: "×1", ms: 1200 }, { label: "×4", ms: 300 }, { label: "×10", ms: 120 }]

/** Pick a replay window: warm-up candles shown at start + candles to play. */
export function replayWindow(candles: Candle[], rand: () => number, warmup = 48, play = 120) {
  const start = Math.floor(rand() * Math.max(1, candles.length - warmup - play))
  return { warm: candles.slice(start, start + warmup), play: candles.slice(start + warmup, start + warmup + play) }
}
