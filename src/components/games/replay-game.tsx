"use client"

import { useEffect, useState } from "react"
import { Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FIXTURES } from "@/lib/market/fixtures"
import { rng } from "@/lib/logic/exam"
import { REPLAY_SPEEDS, replayWindow, scoreReplay } from "@/lib/logic/games/replay"
import { executeBuy, executeSell, maxDrawdown, type Position } from "@/lib/logic/trading"
import type { Candle } from "@/lib/market/types"
import { useProgress } from "@/lib/store"
import { cn, fmtPct, fmtPrice, fmtUsd } from "@/lib/utils"
import { GameChart, type GameLine, type GameMarker } from "./game-chart"
import { GameResult } from "./game-result"

const START = 1000
const LIQ = 1_000_000 // replayed pools are liquid: fixed liquidity for slippage
const MARKET = { chainId: "solana", pairAddress: "replay", tokenAddress: "replay", symbol: "REPLAY", name: "Replay" }

interface Session { symbol: string; interval: number; warm: Candle[]; play: Candle[] }
interface Stats { trades: number; withStop: number; maxSizePct: number }

export function ReplayGame() {
  const recordGame = useProgress((s) => s.recordGame)
  const [session, setSession] = useState<Session | null>(null)
  const [idx, setIdx] = useState(0) // number of played candles shown
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [cash, setCash] = useState(START)
  const [pos, setPos] = useState<Position | null>(null)
  const [equity, setEquity] = useState<number[]>([START])
  const [stats, setStats] = useState<Stats>({ trades: 0, withStop: 0, maxSizePct: 0 })
  const [markers, setMarkers] = useState<GameMarker[]>([])
  const [amount, setAmount] = useState("50")
  const [sl, setSl] = useState("8")
  const [tp, setTp] = useState("16")
  const [useSl, setUseSl] = useState(true)
  const [msg, setMsg] = useState("")
  const [result, setResult] = useState<{ score: number; notes: string[]; pnlPct: number; dd: number } | null>(null)

  const start = () => {
    const r = rng(Date.now())
    const series = FIXTURES[Math.floor(r() * FIXTURES.length)]
    const w = replayWindow(series.candles, r)
    setSession({ symbol: series.symbol, interval: series.interval, ...w })
    setIdx(0); setPlaying(false); setCash(START); setPos(null); setEquity([START]); setStats({ trades: 0, withStop: 0, maxSizePct: 0 }); setMarkers([]); setResult(null); setMsg("")
  }

  const finish = (s: Session, finalCash: number, finalPos: Position | null, eq: number[], st: Stats) => {
    let c = finalCash
    if (finalPos) {
      const r = executeSell({ position: finalPos, marketPrice: s.play[s.play.length - 1].close, liquidityUsd: LIQ })
      if (r.ok) c += r.fill.usd
    }
    const curve = [...eq, c]
    const pnlPct = (c / START - 1) * 100
    const dd = maxDrawdown(curve) * 100
    const sc = scoreReplay({ trades: st.trades, withStop: st.withStop, maxDrawdownPct: dd, maxSizePct: st.maxSizePct, pnlPct })
    setPlaying(false)
    setResult({ ...sc, pnlPct, dd })
    recordGame("replay", sc.score, 100)
  }

  // advance one candle per tick, applying stop-loss / take-profit on the candle's range
  useEffect(() => {
    if (!playing || !session || result) return
    const t = window.setTimeout(() => {
      const candle = session.play[idx]
      if (!candle) return
      let c = cash
      let p = pos
      if (p) {
        const hitSl = p.stopLoss != null && candle.low <= p.stopLoss
        const hitTp = !hitSl && p.takeProfit != null && candle.high >= p.takeProfit
        if (hitSl || hitTp) {
          const r = executeSell({ position: p, marketPrice: hitSl ? p.stopLoss! : p.takeProfit!, liquidityUsd: LIQ, trigger: hitSl ? "stop-loss" : "take-profit" })
          if (r.ok) {
            c += r.fill.usd
            setMarkers((m) => [...m, { time: candle.time, text: hitSl ? "Stop" : "TP", color: hitSl ? "#FF4D6D" : "#22E58B", position: hitSl ? "belowBar" : "aboveBar", shape: "circle" }])
            setMsg(hitSl ? `Stop touché : ${fmtUsd(r.fill.realizedPnl ?? 0)}. Perte limitée.` : `Take-profit : ${fmtUsd(r.fill.realizedPnl ?? 0)}.`)
            p = null
          }
        }
      }
      const eq = c + (p ? p.qty * candle.close : 0)
      setCash(c); setPos(p)
      const nextEq = [...equity, eq]
      setEquity(nextEq)
      const n = idx + 1
      setIdx(n)
      if (n >= session.play.length) finish(session, c, p, nextEq, stats)
    }, REPLAY_SPEEDS[speed].ms)
    return () => window.clearTimeout(t)
    // finish() is recreated each render but only reads its arguments
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, idx, session, speed, result, cash, pos, equity, stats])

  if (!session) {
    return (
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <p>Rejoue une vraie séance de marché en accéléré avec <strong>1 000 $ fictifs</strong>. Achète, vends, place tes stops : la séance défile bougie par bougie.</p>
        <p className="text-sm text-muted-foreground">Le score récompense la discipline : stop sur chaque trade, position ≤ 10 % du capital, drawdown limité. Le gain ne compte que pour 15 %.</p>
        <Button onClick={start} data-testid="start-game">Charger une séance</Button>
      </div>
    )
  }

  if (result) {
    return (
      <GameResult score={result.score} max={100} onReplay={start} title={`Séance ${session.symbol} terminée`}>
        <p className="text-sm">Résultat : <span className={result.pnlPct >= 0 ? "text-gain" : "text-loss"}>{fmtPct(result.pnlPct)}</span> · drawdown max {result.dd.toFixed(1).replace(".", ",")} % · {stats.trades} trade(s)</p>
        <ul className="mx-auto max-w-md list-disc pl-5 text-left text-sm text-muted-foreground">{result.notes.map((n) => <li key={n}>{n}</li>)}</ul>
      </GameResult>
    )
  }

  const shown = [...session.warm, ...session.play.slice(0, idx)]
  const price = shown[shown.length - 1].close
  const eqNow = cash + (pos ? pos.qty * price : 0)
  const lines: GameLine[] = pos ? [
    { price: pos.entryPrice, title: "Entrée", color: "#8A94A8" },
    ...(pos.stopLoss ? [{ price: pos.stopLoss, title: "SL", color: "#FF4D6D" }] : []),
    ...(pos.takeProfit ? [{ price: pos.takeProfit, title: "TP", color: "#22E58B" }] : []),
  ] : []

  const buy = () => {
    const usd = Number(amount.replace(",", "."))
    const slN = Number(sl.replace(",", ".")), tpN = Number(tp.replace(",", "."))
    const r = executeBuy({ market: MARKET, marketPrice: price, usd, cash, liquidityUsd: LIQ, stopLoss: useSl && slN > 0 ? price * (1 - slN / 100) : null, takeProfit: tpN > 0 ? price * (1 + tpN / 100) : null, reason: "replay" })
    if (!r.ok) return setMsg(r.error)
    setCash(cash - r.fill.usd); setPos(r.position)
    setStats((s) => ({ trades: s.trades + 1, withStop: s.withStop + (r.fill.hadStopLoss ? 1 : 0), maxSizePct: Math.max(s.maxSizePct, usd / eqNow * 100) }))
    setMarkers((m) => [...m, { time: shown[shown.length - 1].time, text: "Achat", color: "#8B5CF6", position: "belowBar", shape: "arrowUp" }])
    setMsg(r.fill.hadStopLoss ? "Achat avec stop : ton risque est défini." : "Achat SANS stop-loss : ton risque n'a pas de limite.")
  }
  const sell = () => {
    if (!pos) return
    const r = executeSell({ position: pos, marketPrice: price, liquidityUsd: LIQ })
    if (!r.ok) return setMsg(r.error)
    setCash(cash + r.fill.usd); setPos(null)
    setMarkers((m) => [...m, { time: shown[shown.length - 1].time, text: "Vente", color: "#FFB547", position: "aboveBar", shape: "arrowDown" }])
    setMsg(`Vendu : ${fmtUsd(r.fill.realizedPnl ?? 0)}.`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>{session.symbol} · bougies {session.interval === 300 ? "5 min" : "1 h"} · {idx}/{session.play.length}</span>
        <span>Capital : <strong className={eqNow >= START ? "text-gain" : "text-loss"}>{fmtUsd(eqNow)}</strong></span>
      </div>
      <GameChart candles={shown} markers={markers} lines={lines} mode="append" />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => setPlaying(!playing)} data-testid="play">{playing ? <><Pause /> Pause</> : <><Play /> {idx ? "Reprendre" : "Lancer"}</>}</Button>
        {REPLAY_SPEEDS.map((s, k) => (
          <button key={s.label} onClick={() => setSpeed(k)} aria-pressed={speed === k} className={cn("rounded-md px-2 py-1 text-xs font-semibold", speed === k ? "bg-violet-strong text-white" : "text-muted-foreground")}>{s.label}</button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => finish(session, cash, pos, equity, stats)}>Terminer</Button>
      </div>
      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        <label className="space-y-1 text-sm">Montant ($)<Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        <label className="space-y-1 text-sm"><span className="flex items-center gap-2"><input type="checkbox" checked={useSl} onChange={(e) => setUseSl(e.target.checked)} /> Stop (−%)</span><Input inputMode="decimal" value={sl} disabled={!useSl} onChange={(e) => setSl(e.target.value)} /></label>
        <label className="space-y-1 text-sm">Take-profit (+%)<Input inputMode="decimal" value={tp} onChange={(e) => setTp(e.target.value)} /></label>
        {pos ? <Button variant="destructive" onClick={sell}>Vendre</Button> : <Button onClick={buy} data-testid="replay-buy">Acheter</Button>}
      </div>
      <p className="text-sm text-muted-foreground" role="status">
        {pos ? <>Position : {fmtUsd(pos.qty * price)} (entrée {fmtPrice(pos.entryPrice)}). </> : "Pas de position. "}
        {msg}
      </p>
    </div>
  )
}
