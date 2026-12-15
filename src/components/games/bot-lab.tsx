"use client"

import { useEffect, useMemo, useState } from "react"
import { Bot, FlaskConical, Pause, Play, RotateCcw, SkipForward } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FIXTURES } from "@/lib/market/fixtures"
import {
  BOTS, BOT_START, backtest, botById, lessons, robustness, windows,
  type BacktestResult, type BotId, type BotParams, type Robustness, type Window,
} from "@/lib/logic/bots"
import { REPLAY_SPEEDS } from "@/lib/logic/games/replay"
import { cn, fmtPct, fmtPrice, fmtUsd } from "@/lib/utils"
import { GameChart, type GameLine, type GameMarker } from "./game-chart"

const WARMUP = 30
const EXIT_LABEL = { "stop-loss": "Stop", "take-profit": "TP", signal: "Sortie", fin: "Fin" } as const

interface Run { id: number; window: Window; result: BacktestResult; params: BotParams; bot: BotId }

const num = (s: string) => Number(s.replace(",", "."))

export function BotLab() {
  const [botId, setBotId] = useState<BotId>("tendance")
  const bot = botById(botId)
  const [size, setSize] = useState(String(bot.defaults.sizePct))
  const [useSl, setUseSl] = useState(true)
  const [sl, setSl] = useState(String(bot.defaults.slPct ?? 8))
  const [useTp, setUseTp] = useState(bot.defaults.tpPct != null)
  const [tp, setTp] = useState(String(bot.defaults.tpPct ?? 16))
  const [run, setRun] = useState<Run | null>(null)
  const [idx, setIdx] = useState(0) // candles revealed after warm-up
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [robust, setRobust] = useState<(Robustness & { bot: BotId }) | null>(null)

  const pick = (id: BotId) => {
    const d = botById(id).defaults
    setBotId(id); setSize(String(d.sizePct)); setUseSl(d.slPct != null); setSl(String(d.slPct ?? 8)); setUseTp(d.tpPct != null); setTp(String(d.tpPct ?? 16))
    setRun(null); setRobust(null); setPlaying(false)
  }

  const params = (): BotParams | string => {
    const s = num(size)
    if (!(s > 0 && s <= 100)) return "Taille de position entre 1 et 100 %."
    const slN = num(sl), tpN = num(tp)
    if (useSl && !(slN > 0 && slN < 100)) return "Stop-loss entre 0 et 100 %."
    if (useTp && !(tpN > 0)) return "Take-profit invalide."
    return { sizePct: s, slPct: useSl ? slN : null, tpPct: useTp ? tpN : null }
  }
  const p = params()
  const error = typeof p === "string" ? p : ""

  const launch = () => {
    if (typeof p === "string") return
    const [w] = windows(FIXTURES, 1, Date.now() % 1_000_000)
    setRun({ id: Date.now(), window: w, result: backtest(botId, w.candles, p, { warmup: WARMUP, seed: Date.now() % 9973 }), params: p, bot: botId })
    setIdx(0); setPlaying(true)
  }

  const testMany = () => {
    if (typeof p === "string") return
    setRobust({ ...robustness(botId, p, windows(FIXTURES, 30, Date.now() % 1_000_000)), bot: botId })
  }

  const total = run ? run.window.candles.length - WARMUP : 0
  const done = !!run && idx >= total

  useEffect(() => {
    if (!playing || !run || idx >= total) return
    const t = window.setTimeout(() => setIdx((i) => i + 1), REPLAY_SPEEDS[speed].ms / 3)
    return () => window.clearTimeout(t)
  }, [playing, run, idx, total, speed])

  const view = useMemo(() => {
    if (!run) return null
    const shown = run.window.candles.slice(0, WARMUP + idx)
    const now = shown[shown.length - 1]?.time ?? 0
    const closed = run.result.trades.filter((t) => t.exitTime <= now)
    const open = run.result.trades.find((t) => t.entryTime <= now && t.exitTime > now) ?? null
    const markers: GameMarker[] = []
    for (const t of run.result.trades) {
      if (t.entryTime <= now) markers.push({ time: t.entryTime, text: "Achat", color: "#8B5CF6", position: "belowBar", shape: "arrowUp" })
      if (t.exitTime <= now) markers.push({ time: t.exitTime, text: EXIT_LABEL[t.exitKind], color: t.pnl > 0 ? "#22E58B" : "#FF4D6D", position: "aboveBar", shape: "arrowDown" })
    }
    const lines: GameLine[] = []
    if (open) {
      lines.push({ price: open.entryPrice, title: "Entrée", color: "#8A94A8" })
      if (run.params.slPct) lines.push({ price: open.entryPrice * (1 - run.params.slPct / 100), title: "SL", color: "#FF4D6D" })
      if (run.params.tpPct) lines.push({ price: open.entryPrice * (1 + run.params.tpPct / 100), title: "TP", color: "#22E58B" })
    }
    const eq = run.result.equity.slice(0, Math.max(1, idx))
    return { shown, closed, open, markers, lines, eq, capital: eq[eq.length - 1]?.value ?? BOT_START }
  }, [run, idx])

  return (
    <div className="space-y-6">
      <section aria-labelledby="choose-bot" className="space-y-3">
        <h2 id="choose-bot" className="font-display text-xl font-bold">1. Choisis un bot</h2>
        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Stratégie du bot">
          {BOTS.map((b) => (
            <button
              key={b.id} role="radio" aria-checked={botId === b.id} onClick={() => pick(b.id)} data-testid={`bot-${b.id}`}
              className={cn("rounded-2xl border bg-surface p-4 text-left transition hover:border-violet/60", botId === b.id ? "border-violet ring-1 ring-violet" : "border-border")}
            >
              <p className="font-semibold"><span aria-hidden>{b.emoji}</span> {b.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{b.idea}</p>
            </button>
          ))}
        </div>
        <div className="space-y-1 rounded-xl border border-border bg-surface-2 p-4 text-sm">
          <p><strong>Comment il pense :</strong> {bot.how}</p>
          <p className="text-warn"><strong>Quand il perd :</strong> {bot.weakness}</p>
        </div>
      </section>

      <section aria-labelledby="bot-params" className="space-y-3">
        <h2 id="bot-params" className="font-display text-xl font-bold">2. Règle son risque</h2>
        <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-3">
          <label className="space-y-1 text-sm">Taille par trade (% du capital)<Input inputMode="decimal" value={size} onChange={(e) => setSize(e.target.value)} data-testid="bot-size" /></label>
          <label className="space-y-1 text-sm"><span className="flex items-center gap-2"><input type="checkbox" checked={useSl} onChange={(e) => setUseSl(e.target.checked)} data-testid="bot-use-sl" /> Stop-loss (−%)</span><Input inputMode="decimal" value={sl} disabled={!useSl} onChange={(e) => setSl(e.target.value)} /></label>
          <label className="space-y-1 text-sm"><span className="flex items-center gap-2"><input type="checkbox" checked={useTp} onChange={(e) => setUseTp(e.target.checked)} /> Take-profit (+%)</span><Input inputMode="decimal" value={tp} disabled={!useTp} onChange={(e) => setTp(e.target.value)} /></label>
        </div>
        {!useSl && <p className="text-sm text-loss">Bot sans stop-loss : une seule chute violente peut effacer tous ses gains. Teste-le pour le voir, mais ne fais jamais ça en vrai.</p>}
        {error && <p className="text-sm text-loss" role="alert">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={launch} disabled={!!error} data-testid="bot-launch"><Bot /> Lancer sur une séance</Button>
          <Button variant="outline" onClick={testMany} disabled={!!error} data-testid="bot-robust"><FlaskConical /> Tester sur 30 séances</Button>
        </div>
        <p className="text-xs text-muted-foreground">Capital du bot : {fmtUsd(BOT_START, 0)} fictifs, séparé de ton compte démo. Séances tirées au hasard dans de vrais historiques (Bonk, WIF, POPCAT, Fartcoin). Frais de 0,30 % + réseau inclus.</p>
      </section>

      {run && view && (
        <section aria-labelledby="bot-run" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="bot-run" className="font-display text-xl font-bold">{botById(run.bot).emoji} {run.window.symbol} · bougies {run.window.interval === 300 ? "5 min" : "1 h"}</h2>
            <span className="text-sm">Capital du bot : <strong className={view.capital >= BOT_START ? "text-gain" : "text-loss"} data-testid="bot-capital">{fmtUsd(view.capital)}</strong></span>
          </div>
          <GameChart key={run.id} candles={view.shown} markers={view.markers} lines={view.lines} mode={done ? "set" : "append"} />
          <div className="flex flex-wrap items-center gap-2">
            {!done && <Button size="sm" onClick={() => setPlaying(!playing)}>{playing ? <><Pause /> Pause</> : <><Play /> Reprendre</>}</Button>}
            {REPLAY_SPEEDS.map((s, k) => (
              <button key={s.label} onClick={() => setSpeed(k)} aria-pressed={speed === k} className={cn("rounded-md px-2 py-1 text-xs font-semibold", speed === k ? "bg-violet-strong text-white" : "text-muted-foreground")}>{s.label}</button>
            ))}
            {!done && <Button size="sm" variant="ghost" onClick={() => setIdx(total)} data-testid="bot-skip"><SkipForward /> Aller à la fin</Button>}
            {done && <Button size="sm" variant="outline" onClick={launch}><RotateCcw /> Autre séance</Button>}
            <span className="text-xs text-muted-foreground">{Math.min(idx, total)}/{total} bougies</span>
          </div>
          <p className="text-sm" role="status">
            {view.open ? <>En position depuis {fmtPrice(view.open.entryPrice)}. <span className="text-muted-foreground">Pourquoi : {view.open.entryReason}</span></> : <span className="text-muted-foreground">Pas de position : le bot attend son signal.</span>}
          </p>
          <EquityLine values={view.eq.map((e) => e.value)} />
          <TradeJournal trades={view.closed} />
          {done && <Summary result={run.result} params={run.params} />}
        </section>
      )}

      {robust && <RobustPanel r={robust} />}
    </div>
  )
}

function EquityLine({ values }: { values: number[] }) {
  const all = [BOT_START, ...values]
  const min = Math.min(...all), max = Math.max(...all)
  const span = max - min || 1
  const pts = all.map((v, i) => `${(i / Math.max(1, all.length - 1)) * 100},${40 - ((v - min) / span) * 36 - 2}`).join(" ")
  const base = 40 - ((BOT_START - min) / span) * 36 - 2
  const last = all[all.length - 1]
  return (
    <figure className="rounded-xl border border-border bg-surface p-3">
      <figcaption className="mb-1 text-xs text-muted-foreground">Courbe du capital (ligne pointillée = 1 000 $ de départ)</figcaption>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-20 w-full" aria-hidden>
        <line x1="0" x2="100" y1={base} y2={base} stroke="#8A94A8" strokeDasharray="2 2" strokeWidth="0.3" vectorEffect="non-scaling-stroke" />
        <polyline points={pts} fill="none" stroke={last >= BOT_START ? "#22E58B" : "#FF4D6D"} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </figure>
  )
}

function TradeJournal({ trades }: { trades: BacktestResult["trades"] }) {
  if (!trades.length) return null
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <h3 className="mb-2 font-semibold">Journal du bot</h3>
      <ol className="space-y-2 text-sm" data-testid="bot-journal">
        {[...trades].reverse().map((t) => (
          <li key={t.entryTime} className="border-b border-border pb-2 last:border-0">
            <p><span className={t.pnl > 0 ? "text-gain" : "text-loss"}>{fmtUsd(t.pnl)} ({fmtPct(t.pnlPct, 1)})</span> · {EXIT_LABEL[t.exitKind]} · frais {fmtUsd(t.fees)}</p>
            <p className="text-muted-foreground">Entrée : {t.entryReason}</p>
            <p className="text-muted-foreground">Sortie : {t.exitReason}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Summary({ result, params }: { result: BacktestResult; params: BotParams }) {
  return (
    <div className="space-y-3 rounded-2xl border border-violet/50 bg-violet/10 p-5" data-testid="bot-summary">
      <h3 className="font-display text-lg font-bold">Bilan de la séance</h3>
      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Stat label="Résultat du bot" value={fmtPct(result.pnlPct)} tone={result.pnlPct} />
        <Stat label="Garder le token" value={fmtPct(result.holdPct, 1)} tone={result.holdPct} />
        <Stat label="Drawdown max" value={`${result.maxDrawdownPct.toFixed(1).replace(".", ",")} %`} />
        <Stat label="Frais payés" value={fmtUsd(result.fees)} />
      </dl>
      <ul className="list-disc space-y-1 pl-5 text-sm">{lessons(result, params).map((l) => <li key={l}>{l}</li>)}</ul>
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: number }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("font-semibold", tone != null && (tone > 0 ? "text-gain" : tone < 0 ? "text-loss" : ""))}>{value}</dd>
    </div>
  )
}

function RobustPanel({ r }: { r: Robustness & { bot: BotId } }) {
  const max = Math.max(1, ...r.runs.map((x) => Math.abs(x.pnlPct)))
  const n = r.runs.length
  return (
    <section aria-labelledby="robust" className="space-y-3 rounded-2xl border border-border bg-surface p-5" data-testid="bot-robust-result">
      <h2 id="robust" className="font-display text-xl font-bold">{botById(r.bot).emoji} Test sur {n} séances</h2>
      <div className="flex h-32 items-center gap-0.5" aria-hidden>
        {r.runs.map((x, i) => (
          <div key={i} className="flex h-full flex-1 flex-col justify-center">
            <div className="flex h-1/2 items-end"><div className="w-full rounded-t-sm bg-gain" style={{ height: `${x.pnlPct > 0 ? (x.pnlPct / max) * 100 : 0}%` }} /></div>
            <div className="flex h-1/2 items-start border-t border-border"><div className="w-full rounded-b-sm bg-loss" style={{ height: `${x.pnlPct < 0 ? (-x.pnlPct / max) * 100 : 0}%` }} /></div>
          </div>
        ))}
      </div>
      <p className="text-sm">
        Gagnant sur <strong>{r.wins}/{n}</strong> séances · médiane <strong className={r.median >= 0 ? "text-gain" : "text-loss"}>{fmtPct(r.median)}</strong> · meilleure {fmtPct(r.best, 1)} · pire {fmtPct(r.worst, 1)}.
      </p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
        <li>Chaque barre est une séance différente. La même règle gagne sur certaines et perd sur d&apos;autres : un seul bon résultat ne prouve rien.</li>
        <li>Compare avec le 🎲 bot au hasard. Si une stratégie ne fait pas nettement mieux que lui sur beaucoup de séances, son « avantage » est probablement de la chance.</li>
        <li>Les bots vendus en ligne montrent leur meilleure séance. Personne ne publie les 30 barres.</li>
      </ul>
    </section>
  )
}
