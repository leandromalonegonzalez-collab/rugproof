/**
 * Demo-trading engine (100 % fictitious money). Pure functions so they can be unit-tested.
 * Price impact follows a constant-product AMM (x·y = k), the model used by most memecoin pools.
 */

export const FEE_RATE = 0.003 // 0.30 % swap fee (typical DEX pool fee)
export const NETWORK_FEE_USD = 0.02 // flat simulated network/priority fee per transaction
export const DEFAULT_LIQUIDITY_USD = 10_000 // used when the pool liquidity is unknown
export const MAX_POSITION_SHARE = 0.1 // pedagogical guardrail: warn above 10 % of capital

export interface MarketRef {
  chainId: string
  pairAddress: string
  tokenAddress: string
  symbol: string
  name: string
}

export interface Position extends MarketRef {
  id: string
  qty: number
  entryPrice: number // average execution price (after slippage, before fees)
  costUsd: number // total spent, fees included
  stopLoss: number | null
  takeProfit: number | null
  openedAt: number
  reason: string
}

export type OrderKind = "limit-buy" | "limit-sell"
export interface PendingOrder extends MarketRef {
  id: string
  kind: OrderKind
  triggerPrice: number
  usdAmount?: number // for buys
  reservedUsd?: number // cash locked at placement for a limit buy (amount + fees)
  qty?: number // for sells
  positionId?: string
  stopLoss: number | null
  takeProfit: number | null
  reason: string
  createdAt: number
}

export type Trigger = "market" | "limit" | "stop-loss" | "take-profit"
export interface Fill extends MarketRef {
  id: string
  side: "buy" | "sell"
  qty: number
  price: number // execution price
  marketPrice: number // reference price before impact
  feeUsd: number
  slippagePct: number
  usd: number // spent (buy, fees incl.) or received (sell, fees deducted)
  realizedPnl: number | null
  hadStopLoss: boolean
  trigger: Trigger
  reason: string
  at: number
}

/** Average execution price for a buy of `usd` (before fees) into a pool with total liquidity `liquidityUsd`. */
export function buyExecution(marketPrice: number, usd: number, liquidityUsd: number | null | undefined) {
  const x = Math.max(1, (liquidityUsd && liquidityUsd > 0 ? liquidityUsd : DEFAULT_LIQUIDITY_USD) / 2)
  const impact = usd / x
  const price = marketPrice * (1 + impact)
  return { price, slippagePct: impact * 100, qty: usd / price }
}

/** Average execution price for selling `qty` tokens. */
export function sellExecution(marketPrice: number, qty: number, liquidityUsd: number | null | undefined) {
  const x = Math.max(1, (liquidityUsd && liquidityUsd > 0 ? liquidityUsd : DEFAULT_LIQUIDITY_USD) / 2)
  const y = x / marketPrice
  const price = marketPrice / (1 + qty / y)
  return { price, slippagePct: (1 - price / marketPrice) * 100, usd: qty * price }
}

export function feeFor(usd: number) {
  return usd * FEE_RATE + NETWORK_FEE_USD
}

export interface BuyResult { ok: true; position: Position; fill: Fill } 
export interface Fail { ok: false; error: string }

let seq = 0
export const uid = (p: string) => `${p}_${Date.now().toString(36)}_${(seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

export function executeBuy(args: {
  market: MarketRef; marketPrice: number; usd: number; cash: number; liquidityUsd: number | null
  stopLoss: number | null; takeProfit: number | null; reason: string; trigger?: Trigger; now?: number
}): BuyResult | Fail {
  const { market, marketPrice, usd, cash, liquidityUsd, stopLoss, takeProfit, reason } = args
  if (!(marketPrice > 0)) return { ok: false, error: "Prix indisponible." }
  if (!(usd > 0)) return { ok: false, error: "Montant invalide." }
  const fee = feeFor(usd)
  if (usd + fee > cash + 1e-9) return { ok: false, error: "Solde démo insuffisant (frais inclus)." }
  if (stopLoss != null && stopLoss >= marketPrice) return { ok: false, error: "Le stop-loss doit être sous le prix d'entrée." }
  if (takeProfit != null && takeProfit <= marketPrice) return { ok: false, error: "Le take-profit doit être au-dessus du prix d'entrée." }
  const ex = buyExecution(marketPrice, usd, liquidityUsd)
  const now = args.now ?? Date.now()
  const position: Position = {
    ...market, id: uid("pos"), qty: ex.qty, entryPrice: ex.price, costUsd: usd + fee,
    stopLoss, takeProfit, openedAt: now, reason,
  }
  const fill: Fill = {
    ...market, id: uid("fill"), side: "buy", qty: ex.qty, price: ex.price, marketPrice, feeUsd: fee,
    slippagePct: ex.slippagePct, usd: usd + fee, realizedPnl: null, hadStopLoss: stopLoss != null,
    trigger: args.trigger ?? "market", reason, at: now,
  }
  return { ok: true, position, fill }
}

export function executeSell(args: {
  position: Position; marketPrice: number; qty?: number; liquidityUsd: number | null; trigger?: Trigger; now?: number
}): { ok: true; fill: Fill; remaining: Position | null } | Fail {
  const { position, marketPrice, liquidityUsd } = args
  if (!(marketPrice > 0)) return { ok: false, error: "Prix indisponible." }
  const qty = Math.min(position.qty, args.qty ?? position.qty)
  if (!(qty > 0)) return { ok: false, error: "Quantité invalide." }
  const ex = sellExecution(marketPrice, qty, liquidityUsd)
  const fee = feeFor(ex.usd)
  const proceeds = Math.max(0, ex.usd - fee)
  const share = qty / position.qty
  const costPart = position.costUsd * share
  const fill: Fill = {
    chainId: position.chainId, pairAddress: position.pairAddress, tokenAddress: position.tokenAddress,
    symbol: position.symbol, name: position.name,
    id: uid("fill"), side: "sell", qty, price: ex.price, marketPrice, feeUsd: fee, slippagePct: ex.slippagePct,
    usd: proceeds, realizedPnl: proceeds - costPart, hadStopLoss: position.stopLoss != null,
    trigger: args.trigger ?? "market", reason: position.reason, at: args.now ?? Date.now(),
  }
  const remainingQty = position.qty - qty
  const remaining = remainingQty > position.qty * 1e-9
    ? { ...position, qty: remainingQty, costUsd: position.costUsd - costPart }
    : null
  return { ok: true, fill, remaining }
}

export function unrealizedPnl(p: Position, price: number) {
  const value = p.qty * price
  return { value, pnl: value - p.costUsd, pct: p.costUsd > 0 ? (value - p.costUsd) / p.costUsd * 100 : 0 }
}

/** Which automatic exits fire at the current price. */
export function triggeredExit(p: Position, price: number): Trigger | null {
  if (p.stopLoss != null && price <= p.stopLoss) return "stop-loss"
  if (p.takeProfit != null && price >= p.takeProfit) return "take-profit"
  return null
}

export function orderTriggered(o: PendingOrder, price: number) {
  return o.kind === "limit-buy" ? price <= o.triggerPrice : price >= o.triggerPrice
}

/** Pedagogical warnings shown before confirming a buy. */
export function guardrails(args: { usd: number; equity: number; stopLoss: number | null; reason: string; liquidityUsd: number | null }) {
  const warnings: { code: string; text: string; severity: "warn" | "danger" }[] = []
  const share = args.equity > 0 ? args.usd / args.equity : 1
  if (share > MAX_POSITION_SHARE)
    warnings.push({ code: "size", severity: "danger", text: `Cette position représente ${(share * 100).toFixed(1).replace(".", ",")} % de ton capital. Au-delà de 10 %, un seul rug peut détruire ton compte.` })
  if (args.stopLoss == null)
    warnings.push({ code: "no-sl", severity: "danger", text: "Pas de stop-loss : tu ne sais pas où tu sors si ça tourne mal. Définis ta perte maximale avant d'entrer." })
  if (args.reason.trim().length < 10)
    warnings.push({ code: "reason", severity: "warn", text: "Écris ta raison d'entrée (10 caractères minimum). Sans raison, pas de trade." })
  if (args.liquidityUsd == null)
    warnings.push({ code: "liq-unknown", severity: "warn", text: "Liquidité inconnue : le slippage est estimé avec 10 000 $ de liquidité." })
  else if (args.liquidityUsd < 20_000)
    warnings.push({ code: "liq-low", severity: "warn", text: "Liquidité très faible : gros slippage et risque de rug élevé." })
  return warnings
}

/** Position size (USD) so that hitting the stop loses `riskPct` of capital. */
export function positionSizeUsd(capital: number, riskPct: number, entry: number, stop: number) {
  if (!(entry > 0) || !(stop > 0) || stop >= entry) return 0
  const riskUsd = capital * riskPct / 100
  const lossPerUsd = (entry - stop) / entry
  return riskUsd / lossPerUsd
}

export function riskReward(entry: number, stop: number, target: number) {
  if (!(entry > stop) || !(target > entry)) return null
  return (target - entry) / (entry - stop)
}

export interface Stats {
  trades: number; wins: number; losses: number; winrate: number; totalPnl: number
  avgWin: number; avgLoss: number; expectancy: number; maxDrawdownPct: number; withStopLossPct: number
}

export function computeStats(fills: Fill[], equityCurve: { t: number; v: number }[]): Stats {
  const closed = fills.filter((f) => f.side === "sell" && f.realizedPnl != null)
  const wins = closed.filter((f) => (f.realizedPnl ?? 0) > 0)
  const losses = closed.filter((f) => (f.realizedPnl ?? 0) <= 0)
  const sum = (a: Fill[]) => a.reduce((s, f) => s + (f.realizedPnl ?? 0), 0)
  const totalPnl = sum(closed)
  const winrate = closed.length ? wins.length / closed.length : 0
  const avgWin = wins.length ? sum(wins) / wins.length : 0
  const avgLoss = losses.length ? Math.abs(sum(losses)) / losses.length : 0
  const buys = fills.filter((f) => f.side === "buy")
  return {
    trades: closed.length, wins: wins.length, losses: losses.length, winrate, totalPnl, avgWin, avgLoss,
    expectancy: winrate * avgWin - (1 - winrate) * avgLoss,
    maxDrawdownPct: maxDrawdown(equityCurve.map((p) => p.v)) * 100,
    withStopLossPct: buys.length ? buys.filter((b) => b.hadStopLoss).length / buys.length * 100 : 0,
  }
}

/** Max peak-to-trough decline as a fraction (0..1). */
export function maxDrawdown(values: number[]) {
  let peak = -Infinity, mdd = 0
  for (const v of values) {
    if (v > peak) peak = v
    if (peak > 0) mdd = Math.max(mdd, (peak - v) / peak)
  }
  return mdd
}
