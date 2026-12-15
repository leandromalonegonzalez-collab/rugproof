"use client"

import { useState } from "react"
import { ShieldAlert, TriangleAlert, Calculator } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { usePortfolio, equityOf } from "@/lib/trading-store"
import { useQuotes } from "@/lib/quotes-store"
import { buyExecution, sellExecution, executeSell, feeFor, guardrails, positionSizeUsd, riskReward, type MarketRef } from "@/lib/logic/trading"
import type { TokenPair } from "@/lib/market/types"
import { cn, fmtPrice, fmtUsd } from "@/lib/utils"
import { applyRewards } from "./market-ticker"

type Mode = "market" | "limit"
type Side = "buy" | "sell"

const num = (s: string) => {
  const n = Number(s.replace(",", ".").replace(/\s/g, ""))
  return Number.isFinite(n) ? n : NaN
}

export function marketRefOf(p: TokenPair): MarketRef {
  return { chainId: p.chainId, pairAddress: p.pairAddress, tokenAddress: p.baseToken.address, symbol: p.baseToken.symbol, name: p.baseToken.name }
}

/** Order ticket for the demo account: buy and sell tabs. */
export function OrderTicket({ pair }: { pair: TokenPair }) {
  const [side, setSide] = useState<Side>("buy")
  const held = usePortfolio((s) => s.positions.filter((p) => p.chainId === pair.chainId && p.pairAddress === pair.pairAddress).length)
  return (
    <div className="space-y-4 rounded-2xl border border-border bg-surface p-4" data-testid="order-ticket">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-2 p-1" role="group" aria-label="Sens de l'ordre">
        {(["buy", "sell"] as Side[]).map((sd) => (
          <button key={sd} type="button" onClick={() => setSide(sd)} aria-pressed={side === sd} data-testid={`side-${sd}`}
            className={cn("rounded-md py-1.5 text-sm font-semibold", side === sd ? (sd === "buy" ? "bg-gain text-black" : "bg-loss text-white") : "text-muted-foreground")}>
            {sd === "buy" ? "Acheter" : <>Vendre{held > 0 && <span className="ml-1 text-xs">({held})</span>}</>}
          </button>
        ))}
      </div>
      {side === "buy" ? <BuyForm pair={pair} /> : <SellForm pair={pair} />}
    </div>
  )
}

/** Sell form: pick a position on this token and a share of it, see what you get back, sell at market. */
function SellForm({ pair }: { pair: TokenPair }) {
  const positions = usePortfolio((s) => s.positions).filter((p) => p.chainId === pair.chainId && p.pairAddress === pair.pairAddress)
  const sell = usePortfolio((s) => s.sell)
  const pushNotices = useQuotes((s) => s.pushNotices)
  const [posId, setPosId] = useState<string | null>(null)
  const [share, setShare] = useState(100)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const p = positions.find((x) => x.id === posId) ?? positions[0]
  // The ticket only renders once the live pair is loaded, so its price is always available here.
  const quote = { price: pair.priceUsd, liquidityUsd: pair.liquidityUsd }
  const qty = p ? p.qty * share / 100 : 0
  const preview = p && qty > 0 ? executeSell({ position: p, marketPrice: quote.price, qty, liquidityUsd: quote.liquidityUsd }) : null

  const submit = () => {
    setMsg(null)
    if (!p) return setMsg({ ok: false, text: `Tu n'as pas de ${pair.baseToken.symbol} à vendre.` })
    const r = sell(p.id, quote, qty)
    if (!r.ok) return setMsg({ ok: false, text: r.error ?? "Vente refusée." })
    if (r.fill) { pushNotices([r.fill]); applyRewards([r.fill]) }
    const pnl = r.fill!.realizedPnl ?? 0
    setMsg({ ok: true, text: `Vente fictive exécutée à ${fmtPrice(r.fill!.price)} : ${fmtUsd(r.fill!.usd)} récupérés (${pnl >= 0 ? "+" : "−"}${fmtUsd(Math.abs(pnl))}).` })
    setPosId(null)
    setShare(100)
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">Vendre {pair.baseToken.symbol}</h2>
        <span className="text-xs text-muted-foreground">Prix : {fmtPrice(pair.priceUsd)}</span>
      </div>
      {!positions.length ? (
        <p className="text-sm text-muted-foreground" data-testid="sell-empty">Tu n&apos;as pas de {pair.baseToken.symbol} en portefeuille. Achète d&apos;abord, puis reviens ici pour vendre.</p>
      ) : (
        <>
          {positions.length > 1 && (
            <div className="space-y-1">
              <Label htmlFor="sell-pos">Position</Label>
              <select id="sell-pos" value={p?.id} onChange={(e) => setPosId(e.target.value)}
                className="w-full rounded-md border border-border bg-surface-2 px-2 py-1.5 text-sm">
                {positions.map((x, i) => <option key={x.id} value={x.id}>#{i + 1} · entrée {fmtPrice(x.entryPrice)} · {fmtUsd(x.costUsd)}</option>)}
              </select>
            </div>
          )}
          {p && (
            <p className="text-xs text-muted-foreground">Tu détiens {p.qty.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} {p.symbol} (entrée {fmtPrice(p.entryPrice)}).</p>
          )}
          <div className="space-y-1">
            <span className="text-sm font-medium">Quantité à vendre</span>
            <div className="grid grid-cols-4 gap-1" role="group" aria-label="Part à vendre">
              {[25, 50, 75, 100].map((v) => (
                <button key={v} type="button" onClick={() => setShare(v)} aria-pressed={share === v}
                  className={cn("rounded-md border py-1 text-xs font-semibold", share === v ? "border-loss bg-loss/15 text-loss" : "border-border text-muted-foreground")}>
                  {v === 100 ? "Tout" : `${v} %`}
                </button>
              ))}
            </div>
          </div>
          {preview?.ok && (
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg bg-surface-2 p-3 text-xs" data-testid="sell-preview">
              <dt className="text-muted-foreground">Prix moyen estimé</dt><dd className="text-right">{fmtPrice(preview.fill.price)}</dd>
              <dt className="text-muted-foreground">Slippage estimé</dt><dd className={cn("text-right", preview.fill.slippagePct > 2 && "text-warn")}>{preview.fill.slippagePct.toFixed(2).replace(".", ",")} %</dd>
              <dt className="text-muted-foreground">Frais (0,3 % + réseau)</dt><dd className="text-right">{fmtUsd(preview.fill.feeUsd)}</dd>
              <dt className="text-muted-foreground">Tu récupères</dt><dd className="text-right font-semibold">{fmtUsd(preview.fill.usd)}</dd>
              <dt className="text-muted-foreground">Gain / perte réalisé</dt>
              <dd className={cn("text-right font-semibold", (preview.fill.realizedPnl ?? 0) >= 0 ? "text-gain" : "text-loss")}>{fmtUsd(preview.fill.realizedPnl ?? 0)}</dd>
            </dl>
          )}
          <Button className="w-full" variant="destructive" onClick={submit} data-testid="submit-sell">
            {share === 100 ? "Tout vendre" : `Vendre ${share} %`} (argent fictif)
          </Button>
        </>
      )}
      {msg && <p role="status" className={cn("text-sm", msg.ok ? "text-gain" : "text-loss")}>{msg.text}</p>}
    </>
  )
}

/** Buy form: market or limit, stop-loss / take-profit in %, mandatory entry reason. */
function BuyForm({ pair }: { pair: TokenPair }) {
  const cash = usePortfolio((s) => s.cash)
  const positions = usePortfolio((s) => s.positions)
  const buy = usePortfolio((s) => s.buy)
  const placeLimit = usePortfolio((s) => s.placeLimit)
  const quotes = useQuotes((s) => s.quotes)

  const [mode, setMode] = useState<Mode>("market")
  const [amount, setAmount] = useState("50")
  const [limitPrice, setLimitPrice] = useState("")
  const [slPct, setSlPct] = useState("15")
  const [tpPct, setTpPct] = useState("30")
  const [useSl, setUseSl] = useState(true)
  const [useTp, setUseTp] = useState(true)
  const [reason, setReason] = useState("")
  const [ack, setAck] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const price = pair.priceUsd
  const orders = usePortfolio((s) => s.orders)
  const equity = equityOf({ cash, positions, orders }, quotes)
  const entry = mode === "limit" ? num(limitPrice) : price
  const usd = num(amount)
  const sl = useSl && num(slPct) > 0 && num(slPct) < 100 ? entry * (1 - num(slPct) / 100) : null
  const tp = useTp && num(tpPct) > 0 ? entry * (1 + num(tpPct) / 100) : null

  const valid = usd > 0 && entry > 0
  const ex = valid ? buyExecution(entry, usd, pair.liquidityUsd) : null
  const fee = valid ? feeFor(usd) : 0
  const lossAtSl = ex && sl ? (() => { const out = sellExecution(sl, ex.qty, pair.liquidityUsd).usd; return usd + fee - (out - feeFor(out)) })() : null
  const rr = sl && tp && entry ? riskReward(entry, sl, tp) : null
  const warnings = valid ? guardrails({ usd, equity, stopLoss: sl, reason, liquidityUsd: pair.liquidityUsd }) : []
  const dangers = warnings.filter((w) => w.severity === "danger")
  const reasonOk = reason.trim().length >= 10

  const sizeFor1Pct = () => {
    if (!sl || !(entry > 0)) return
    const s = positionSizeUsd(equity, 1, entry, sl)
    setAmount(String(Math.floor(Math.min(s, cash * 0.98) * 100) / 100))
  }

  const submit = () => {
    setMsg(null)
    if (!valid) return setMsg({ ok: false, text: "Montant ou prix invalide." })
    if (!reasonOk) return setMsg({ ok: false, text: "Écris ta raison d'entrée (10 caractères minimum) : c'est ton journal de trade." })
    if (dangers.length && !ack) return setMsg({ ok: false, text: "Coche la case pour confirmer que tu as lu les alertes de risque." })
    const market = marketRefOf(pair)
    if (mode === "limit") {
      if (!(entry < price)) return setMsg({ ok: false, text: "Un achat limite se place sous le prix actuel (sinon, achète au marché)." })
      if (usd + fee > cash) return setMsg({ ok: false, text: "Solde démo insuffisant (frais inclus)." })
      const placed = placeLimit({ ...market, kind: "limit-buy", triggerPrice: entry, usdAmount: usd, stopLoss: sl, takeProfit: tp, reason: reason.trim() })
      if (!placed.ok) return setMsg({ ok: false, text: placed.error ?? "Ordre refusé." })
      setMsg({ ok: true, text: `Ordre limite placé à ${fmtPrice(entry)}. Le montant est bloqué jusqu'à l'exécution ou l'annulation.` })
    } else {
      const r = buy({ market, quote: { price, liquidityUsd: pair.liquidityUsd }, usd, stopLoss: sl, takeProfit: tp, reason: reason.trim() })
      if (!r.ok) return setMsg({ ok: false, text: r.error ?? "Ordre refusé." })
      applyRewards(r.fill ? [r.fill] : [])
      setMsg({ ok: true, text: `Achat fictif exécuté à ${fmtPrice(r.fill!.price)} (slippage ${r.fill!.slippagePct.toFixed(2).replace(".", ",")} %).` })
    }
    setReason("")
    setAck(false)
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">Acheter {pair.baseToken.symbol}</h2>
        <span className="text-xs text-muted-foreground">Dispo : {fmtUsd(cash)}</span>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-2 p-1" role="group" aria-label="Type d'ordre">
        {(["market", "limit"] as Mode[]).map((m) => (
          <button key={m} onClick={() => { setMode(m); if (m === "limit" && !limitPrice) setLimitPrice(String(Number((price * 0.95).toPrecision(4)))) }}
            aria-pressed={mode === m}
            className={cn("rounded-md py-1.5 text-sm font-semibold", mode === m ? "bg-violet-strong text-white" : "text-muted-foreground")}>
            {m === "market" ? "Au marché" : "Limite"}
          </button>
        ))}
      </div>

      {mode === "limit" && (
        <div className="space-y-1">
          <Label htmlFor="limit">Prix d&apos;achat limite ($)</Label>
          <Input id="limit" inputMode="decimal" value={limitPrice} onChange={(e) => setLimitPrice(e.target.value)} />
          <p className="text-xs text-muted-foreground">Prix actuel : {fmtPrice(price)}</p>
        </div>
      )}

      <div className="space-y-1">
        <Label htmlFor="amount">Montant (USD fictifs)</Label>
        <Input id="amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <div className="flex flex-wrap gap-1">
          {[1, 2, 5, 10].map((p) => (
            <button key={p} type="button" onClick={() => setAmount(String(Math.floor(equity * p) / 100))}
              className="rounded-md border border-border px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground">{p} %</button>
          ))}
          <button type="button" onClick={sizeFor1Pct} disabled={!sl}
            className="inline-flex items-center gap-1 rounded-md border border-violet/50 px-2 py-0.5 text-xs text-violet-soft disabled:opacity-40">
            <Calculator className="size-3" /> Taille pour risquer 1 %
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={useSl} onChange={(e) => setUseSl(e.target.checked)} className="accent-[var(--rp-loss)]" /> Stop-loss</label>
          <div className="flex items-center gap-1"><span className="text-sm text-loss">−</span><Input aria-label="Stop-loss en pourcentage" inputMode="decimal" value={slPct} disabled={!useSl} onChange={(e) => setSlPct(e.target.value)} /><span className="text-sm">%</span></div>
          {sl && <p className="text-xs text-muted-foreground">à {fmtPrice(sl)}</p>}
        </div>
        <div className="space-y-1">
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={useTp} onChange={(e) => setUseTp(e.target.checked)} className="accent-[var(--rp-gain)]" /> Take-profit</label>
          <div className="flex items-center gap-1"><span className="text-sm text-gain">+</span><Input aria-label="Take-profit en pourcentage" inputMode="decimal" value={tpPct} disabled={!useTp} onChange={(e) => setTpPct(e.target.value)} /><span className="text-sm">%</span></div>
          {tp && <p className="text-xs text-muted-foreground">à {fmtPrice(tp)}</p>}
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="reason">Pourquoi tu entres ? <span className="text-loss">*</span></Label>
        <Textarea id="reason" rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)}
          placeholder="Ex. : rebond sur support 1h, volume en hausse, liquidité > 1 M$, sortie si cassure." />
        <p className={cn("text-xs", reasonOk ? "text-gain" : "text-muted-foreground")}>{reason.trim().length}/10 caractères minimum · enregistré dans ton journal</p>
      </div>

      {ex && (
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg bg-surface-2 p-3 text-xs">
          <dt className="text-muted-foreground">Prix moyen estimé</dt><dd className="text-right">{fmtPrice(ex.price)}</dd>
          <dt className="text-muted-foreground">Slippage estimé</dt><dd className={cn("text-right", ex.slippagePct > 2 && "text-warn")}>{ex.slippagePct.toFixed(2).replace(".", ",")} %</dd>
          <dt className="text-muted-foreground">Frais (0,3 % + réseau)</dt><dd className="text-right">{fmtUsd(fee)}</dd>
          {lossAtSl != null && <><dt className="text-muted-foreground">Perte si stop touché</dt><dd className="text-right text-loss">−{fmtUsd(lossAtSl)} ({(lossAtSl / Math.max(equity, 1) * 100).toFixed(1).replace(".", ",")} % du capital)</dd></>}
          {rr != null && <><dt className="text-muted-foreground">Ratio risque/rendement</dt><dd className={cn("text-right", rr < 1.5 && "text-warn")}>1 : {rr.toFixed(1).replace(".", ",")}</dd></>}
        </dl>
      )}

      {warnings.length > 0 && (
        <ul className="space-y-2" data-testid="guardrails">
          {warnings.map((w) => (
            <li key={w.code} className={cn("flex gap-2 rounded-lg border p-2 text-xs", w.severity === "danger" ? "border-loss/50 bg-loss/10 text-loss" : "border-warn/40 bg-warn/10 text-warn")}>
              {w.severity === "danger" ? <ShieldAlert className="size-4 shrink-0" /> : <TriangleAlert className="size-4 shrink-0" />}
              <span>{w.text}</span>
            </li>
          ))}
        </ul>
      )}
      {dangers.length > 0 && (
        <label className="flex items-start gap-2 text-xs">
          <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="mt-0.5" />
          J&apos;ai lu les alertes. En vrai, ce trade pourrait me coûter cher.
        </label>
      )}

      <Button className="w-full" onClick={submit} data-testid="submit-order">
        {mode === "market" ? "Acheter (argent fictif)" : "Placer l'ordre limite"}
      </Button>
      {msg && <p role="status" className={cn("text-sm", msg.ok ? "text-gain" : "text-loss")}>{msg.text}</p>}
    </>
  )
}
