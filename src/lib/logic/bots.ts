import type { Candle } from "@/lib/market/types"
import { executeBuy, executeSell, maxDrawdown, type Position } from "./trading"
import { rng } from "./exam"

/**
 * Educational trading bots, 100 % fictitious. Each bot is a tiny, fully explained rule set
 * run on real historical candles (backtest). The point is to show that a rule can win on one
 * session and lose on the next, that fees add up, and that nothing guarantees a gain.
 */

export type BotId = "tendance" | "rebond" | "cassure" | "hasard"

export interface BotParams {
  sizePct: number // share of current capital per trade
  slPct: number | null // stop-loss distance; null = no stop (to show the danger)
  tpPct: number | null // take-profit distance
}

export interface BotDef {
  id: BotId
  emoji: string
  name: string
  idea: string // one-line rule
  how: string // longer explanation
  weakness: string // when it typically loses
  defaults: BotParams
}

export const FAST = 9
export const SLOW = 21
export const DIP_LOOKBACK = 24
export const DIP_PCT = 12
export const BREAKOUT_LOOKBACK = 20
export const RANDOM_CHANCE = 0.06

export const BOTS: BotDef[] = [
  {
    id: "tendance", emoji: "📈", name: "Suiveur de tendance",
    idea: `Achète quand la moyenne rapide (${FAST} bougies) passe au-dessus de la lente (${SLOW}), revend au croisement inverse.`,
    how: "Il ne prédit rien : il attend qu'une hausse soit déjà en cours et espère qu'elle continue. Il rate toujours le début et la fin du mouvement.",
    weakness: "Perd dans un marché sans direction : les moyennes se croisent sans cesse et chaque faux signal coûte des frais et un petit stop.",
    defaults: { sizePct: 10, slPct: 8, tpPct: null },
  },
  {
    id: "rebond", emoji: "🪂", name: "Acheteur de chute",
    idea: `Achète quand le prix a chuté de ${DIP_PCT} % sous son plus haut des ${DIP_LOOKBACK} dernières bougies, vise un rebond.`,
    how: "Il parie qu'une forte baisse est exagérée et que le prix va rebondir. Il gagne souvent un peu, puis perd beaucoup quand la chute continue.",
    weakness: "Sur un memecoin qui s'effondre (ou un rug pull), « acheter la chute » revient à rattraper un couteau qui tombe. Sans stop, c'est la ruine.",
    defaults: { sizePct: 10, slPct: 10, tpPct: 12 },
  },
  {
    id: "cassure", emoji: "🚀", name: "Chasseur de cassure",
    idea: `Achète quand la clôture dépasse le plus haut des ${BREAKOUT_LOOKBACK} dernières bougies.`,
    how: "Il suit le momentum : un nouveau plus haut attire souvent d'autres acheteurs. Il achète cher en espérant revendre plus cher.",
    weakness: "Beaucoup de cassures sont fausses : le prix dépasse le plafond puis retombe aussitôt et touche le stop.",
    defaults: { sizePct: 10, slPct: 8, tpPct: 20 },
  },
  {
    id: "hasard", emoji: "🎲", name: "Bot au hasard",
    idea: "Achète au hasard (une chance sur ~16 à chaque bougie), avec le même stop et le même objectif.",
    how: "Il sert de témoin : si une « vraie » stratégie ne fait pas mieux que lui sur beaucoup de séances, elle n'a probablement aucun avantage.",
    weakness: "Il n'a aucun avantage par construction. Ses bonnes séances montrent à quel point la chance peut ressembler à du talent.",
    defaults: { sizePct: 10, slPct: 8, tpPct: 16 },
  },
]

export const botById = (id: BotId) => BOTS.find((b) => b.id === id)!

export function sma(values: number[], period: number, end: number) {
  if (end + 1 < period) return null
  let s = 0
  for (let i = end - period + 1; i <= end; i++) s += values[i]
  return s / period
}

/** Entry signal at candle `i` (decided on the close). Returns the reason, or null. */
export function entrySignal(id: BotId, candles: Candle[], i: number, rand: () => number): string | null {
  const closes = candles.map((c) => c.close)
  if (id === "tendance") {
    const f = sma(closes, FAST, i), s = sma(closes, SLOW, i)
    const fp = sma(closes, FAST, i - 1), sp = sma(closes, SLOW, i - 1)
    if (f == null || s == null || fp == null || sp == null) return null
    return fp <= sp && f > s ? `La moyenne ${FAST} vient de passer au-dessus de la moyenne ${SLOW} : tendance haussière détectée.` : null
  }
  if (id === "rebond") {
    if (i < DIP_LOOKBACK) return null
    const high = Math.max(...candles.slice(i - DIP_LOOKBACK, i).map((c) => c.high))
    const drop = (1 - closes[i] / high) * 100
    return drop >= DIP_PCT ? `Le prix est ${drop.toFixed(0)} % sous son plus haut récent : le bot parie sur un rebond.` : null
  }
  if (id === "cassure") {
    if (i < BREAKOUT_LOOKBACK) return null
    const high = Math.max(...candles.slice(i - BREAKOUT_LOOKBACK, i).map((c) => c.high))
    return closes[i] > high ? `Clôture au-dessus du plus haut des ${BREAKOUT_LOOKBACK} dernières bougies : cassure.` : null
  }
  return rand() < RANDOM_CHANCE ? "Tirage au sort : le bot achète sans aucune raison." : null
}

/** Discretionary exit signal (besides stop / take-profit). */
export function exitSignal(id: BotId, candles: Candle[], i: number): string | null {
  if (id !== "tendance") return null
  const closes = candles.map((c) => c.close)
  const f = sma(closes, FAST, i), s = sma(closes, SLOW, i)
  return f != null && s != null && f < s ? `La moyenne ${FAST} repasse sous la ${SLOW} : le bot considère la tendance terminée.` : null
}

export type ExitKind = "stop-loss" | "take-profit" | "signal" | "fin"

export interface BotTrade {
  entryTime: number
  entryPrice: number
  entryReason: string
  usdIn: number // fees included
  exitTime: number
  exitPrice: number
  exitKind: ExitKind
  exitReason: string
  pnl: number
  pnlPct: number
  fees: number
}

export interface BacktestResult {
  trades: BotTrade[]
  equity: { time: number; value: number }[]
  start: number
  end: number
  pnlPct: number
  holdPct: number // buy & hold over the same candles, for comparison
  maxDrawdownPct: number
  winRate: number
  fees: number
  worstTradePct: number
}

export const BOT_START = 1000
const LIQ = 1_000_000
const MARKET = { chainId: "solana", pairAddress: "bot", tokenAddress: "bot", symbol: "BOT", name: "Bot" }

/**
 * Runs a bot over `candles`. The first `warmup` candles are only used for indicators.
 * Entries happen at the signal candle's close; SL / TP are checked on following candles'
 * low / high (stop first when both are touched in the same candle: the cautious assumption).
 */
export function backtest(id: BotId, candles: Candle[], params: BotParams, opts: { warmup?: number; seed?: number } = {}): BacktestResult {
  const warmup = opts.warmup ?? 30
  const rand = rng(opts.seed ?? 1)
  let cash = BOT_START
  let pos: (Position & { fees: number; entryTime: number; entryReason: string }) | null = null
  const trades: BotTrade[] = []
  const equity: { time: number; value: number }[] = []

  const close = (i: number, price: number, kind: ExitKind, why: string) => {
    if (!pos) return
    const r = executeSell({ position: pos, marketPrice: price, liquidityUsd: LIQ })
    if (!r.ok) return
    cash += r.fill.usd
    trades.push({
      entryTime: pos.entryTime, entryPrice: pos.entryPrice, entryReason: pos.entryReason, usdIn: pos.costUsd,
      exitTime: candles[i].time, exitPrice: r.fill.price, exitKind: kind, exitReason: why,
      pnl: r.fill.realizedPnl ?? 0, pnlPct: ((r.fill.realizedPnl ?? 0) / pos.costUsd) * 100, fees: pos.fees + r.fill.feeUsd,
    })
    pos = null
  }

  for (let i = warmup; i < candles.length; i++) {
    const c = candles[i]
    if (pos) {
      if (pos.stopLoss != null && c.low <= pos.stopLoss) {
        // a gap below the stop fills at the open, not at the stop: realistic and painful
        close(i, Math.min(pos.stopLoss, c.open), "stop-loss", "Le prix a touché le stop-loss : perte coupée automatiquement.")
      } else if (pos.takeProfit != null && c.high >= pos.takeProfit) {
        close(i, Math.max(pos.takeProfit, c.open), "take-profit", "Objectif atteint : le take-profit encaisse le gain.")
      } else {
        const why = exitSignal(id, candles, i)
        if (why) close(i, c.close, "signal", why)
      }
    }
    if (!pos && i < candles.length - 1) {
      const why = entrySignal(id, candles, i, rand)
      if (why) {
        const usd = (cash * params.sizePct) / 100 / (1 + 0.003)
        const r = executeBuy({
          market: MARKET, marketPrice: c.close, usd: Math.max(0, usd - 0.03), cash, liquidityUsd: LIQ,
          stopLoss: params.slPct ? c.close * (1 - params.slPct / 100) : null,
          takeProfit: params.tpPct ? c.close * (1 + params.tpPct / 100) : null,
          reason: why,
        })
        if (r.ok) {
          cash -= r.fill.usd
          pos = { ...r.position, fees: r.fill.feeUsd, entryTime: c.time, entryReason: why }
        }
      }
    }
    equity.push({ time: c.time, value: cash + (pos ? pos.qty * c.close : 0) })
  }
  if (pos) close(candles.length - 1, candles[candles.length - 1].close, "fin", "Fin de la séance : le bot solde sa position.")
  const endValue = cash
  if (equity.length) equity[equity.length - 1] = { ...equity[equity.length - 1], value: endValue }

  const wins = trades.filter((t) => t.pnl > 0).length
  const first = candles[warmup]?.close ?? 1
  const last = candles[candles.length - 1]?.close ?? first
  return {
    trades, equity, start: BOT_START, end: endValue,
    pnlPct: (endValue / BOT_START - 1) * 100,
    holdPct: (last / first - 1) * 100,
    maxDrawdownPct: maxDrawdown([BOT_START, ...equity.map((e) => e.value)]) * 100,
    winRate: trades.length ? wins / trades.length : 0,
    fees: trades.reduce((s, t) => s + t.fees, 0),
    worstTradePct: trades.length ? Math.min(...trades.map((t) => t.pnlPct)) : 0,
  }
}

/** Plain-language lessons drawn from a backtest. Never promises anything. */
export function lessons(r: BacktestResult, params: BotParams): string[] {
  const out: string[] = []
  if (!r.trades.length) out.push("Le bot n'a trouvé aucun signal : ne rien faire est aussi une décision, et elle ne coûte pas de frais.")
  else {
    out.push(`${r.trades.length} trade(s), ${Math.round(r.winRate * 100)} % gagnants. Un taux de réussite élevé ne suffit pas : une seule grosse perte peut effacer plusieurs petits gains.`)
    const pnl = r.end - r.start
    if (r.fees > 0) out.push(`Frais payés : ${r.fees.toFixed(2).replace(".", ",")} $${pnl !== 0 ? `, soit ${Math.abs(r.fees / pnl * 100).toFixed(0)} % du résultat` : ""}. Plus un bot trade, plus les frais grignotent.`)
  }
  if (r.trades.length && r.pnlPct < r.holdPct) out.push(`Simplement garder le token aurait fait ${r.holdPct > 0 ? "+" : ""}${r.holdPct.toFixed(1).replace(".", ",")} % (sur 100 % du capital, donc avec bien plus de risque). Battre ce témoin est rare.`)
  if (r.holdPct < -15 && r.pnlPct > r.holdPct) out.push("Le token a beaucoup baissé : la petite taille de position et le stop ont protégé le capital. C'est ça, le vrai rôle de la gestion du risque.")
  if (params.slPct == null) out.push(`Sans stop-loss, la pire perte sur un trade a été de ${r.worstTradePct.toFixed(1).replace(".", ",")} %. Sur un rug pull, elle aurait été de −100 %.`)
  if (params.sizePct > 20) out.push(`Chaque trade engage ${params.sizePct} % du capital : quelques pertes d'affilée suffisent à creuser un gros trou.`)
  out.push("Une séance ne prouve rien. Lance le test sur 30 séances pour voir si le résultat tient ou si c'était de la chance.")
  return out
}

export interface Window { symbol: string; interval: number; candles: Candle[] }

/** Random windows across the fixture series, deterministic for a seed. */
export function windows<T extends { symbol: string; interval: number; candles: Candle[] }>(series: T[], n: number, seed: number, len = 180): Window[] {
  const r = rng(seed)
  return Array.from({ length: n }, () => {
    const s = series[Math.floor(r() * series.length)]
    const start = Math.floor(r() * Math.max(1, s.candles.length - len))
    return { symbol: s.symbol, interval: s.interval, candles: s.candles.slice(start, start + len) }
  })
}

export interface Robustness { runs: { symbol: string; pnlPct: number; holdPct: number }[]; wins: number; median: number; best: number; worst: number; beatHold: number }

export function robustness(id: BotId, params: BotParams, ws: Window[], seed = 7): Robustness {
  const runs = ws.map((w, k) => {
    const r = backtest(id, w.candles, params, { seed: seed + k })
    return { symbol: w.symbol, pnlPct: r.pnlPct, holdPct: r.holdPct }
  })
  const sorted = runs.map((r) => r.pnlPct).sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return {
    runs,
    wins: runs.filter((r) => r.pnlPct > 0).length,
    median: sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2,
    best: sorted[sorted.length - 1] ?? 0,
    worst: sorted[0] ?? 0,
    beatHold: runs.filter((r) => r.pnlPct > r.holdPct).length,
  }
}
