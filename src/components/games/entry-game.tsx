"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FIXTURES } from "@/lib/market/fixtures"
import { rng } from "@/lib/logic/exam"
import { analyzeRound } from "@/lib/logic/games/entry-analysis"
import { evaluateEntry, makeRound, type EntryChoice, type EntryOutcome, type EntryRound } from "@/lib/logic/games/entry"
import { useProgress } from "@/lib/store"
import { cn, fmtPrice } from "@/lib/utils"
import { GameChart, type GameLine, type GameMarker } from "./game-chart"
import { GameResult } from "./game-result"

const ROUNDS = 5
const pct = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(1).replace(".", ",")} %`

export function EntryGame() {
  const recordGame = useProgress((s) => s.recordGame)
  const [rounds, setRounds] = useState<EntryRound[] | null>(null)
  const [i, setI] = useState(0)
  const [choice, setChoice] = useState<EntryChoice | null>(null)
  const [useSl, setUseSl] = useState(true)
  const [sl, setSl] = useState("10")
  const [tp, setTp] = useState("20")
  const [outcome, setOutcome] = useState<EntryOutcome | null>(null)
  const [scores, setScores] = useState<number[]>([])

  const start = () => {
    const r = rng(Date.now())
    setRounds(Array.from({ length: ROUNDS }, () => makeRound(FIXTURES, r)))
    setI(0); setScores([]); setOutcome(null); setChoice(null)
  }

  if (!rounds) {
    return (
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <p>Un vrai graphique de memecoin se fige. Tu décides : <strong>acheter</strong>, <strong>attendre</strong>, ou (si tu détiens déjà le token) <strong>garder</strong> ou <strong>vendre</strong>. Puis on révèle la suite.</p>
        <p className="text-sm text-muted-foreground">Le score note la qualité de ta décision <em>et</em> ta gestion du risque (stop-loss, ratio risque/rendement), pas seulement le gain. Le nom du token est caché pour éviter les biais.</p>
        <Button onClick={start} data-testid="start-game">Commencer ({ROUNDS} manches)</Button>
      </div>
    )
  }

  if (i >= ROUNDS) {
    const total = scores.reduce((a, b) => a + b, 0)
    return <GameResult score={total} max={ROUNDS * 100} onReplay={start} />
  }

  const round = rounds[i]
  const price = round.past[round.past.length - 1].close
  const exposed = choice === "buy" || choice === "hold"
  const slN = useSl ? Number(sl.replace(",", ".")) : NaN
  const tpN = Number(tp.replace(",", "."))
  const plan = { choice: choice ?? "wait", slPct: exposed && useSl && slN > 0 && slN < 100 ? slN : null, tpPct: exposed && tpN > 0 ? tpN : null }

  const validate = () => {
    if (!choice) return
    const o = evaluateEntry(round, plan)
    setOutcome(o)
    setScores((s) => [...s, o.score])
  }
  const next = () => {
    const n = i + 1
    if (n >= ROUNDS) recordGame("entree-ou-pas", [...scores].reduce((a, b) => a + b, 0), ROUNDS * 100)
    setI(n); setOutcome(null); setChoice(null)
  }

  const candles = outcome ? [...round.past, ...round.future] : round.past
  const decisionTime = round.past[round.past.length - 1].time
  const markers: GameMarker[] = [{ time: decisionTime, text: "Décision", color: "#8B5CF6", position: "aboveBar", shape: "arrowDown" }]
  if (outcome && outcome.exitIndex != null && outcome.exit !== "end") markers.push({ time: round.future[outcome.exitIndex].time, text: outcome.exit === "stop-loss" ? "Stop" : "TP", color: outcome.exit === "stop-loss" ? "#FF4D6D" : "#22E58B", position: outcome.exit === "stop-loss" ? "belowBar" : "aboveBar", shape: "circle" })
  if (round.holdingEntry) markers.push({ time: round.past[Math.floor(round.past.length * 0.6)].time, text: "Ton entrée", color: "#8A94A8", position: "belowBar", shape: "arrowUp" })
  const lines: GameLine[] = []
  if (exposed && plan.slPct) lines.push({ price: price * (1 - plan.slPct / 100), title: "SL", color: "#FF4D6D" })
  if (exposed && plan.tpPct) lines.push({ price: price * (1 + plan.tpPct / 100), title: "TP", color: "#22E58B" })

  const analysis = outcome ? analyzeRound(round) : null
  if (analysis) {
    lines.push({ price: analysis.plan.slPrice, title: "SL modèle", color: "#F5A524" })
    lines.push({ price: analysis.plan.tpPrice, title: "TP modèle", color: "#8B5CF6" })
  }

  const options: { id: EntryChoice; label: string }[] = round.situation === "flat"
    ? [{ id: "buy", label: "Acheter" }, { id: "wait", label: "Attendre" }]
    : [{ id: "hold", label: "Garder" }, { id: "sell", label: "Vendre" }]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span>Manche <strong>{i + 1}</strong> / {ROUNDS}</span>
        <span className="text-muted-foreground">Bougies {round.interval === 300 ? "5 min" : "1 h"} · token mystère</span>
      </div>
      <GameChart candles={candles} markers={markers} lines={lines} />
      <p className="rounded-lg bg-surface-2 p-3 text-sm">
        {round.situation === "flat"
          ? <>Tu n&apos;as pas de position. Prix actuel : <strong>{fmtPrice(price)}</strong>.</>
          : <>Tu détiens ce token, acheté à {fmtPrice(round.holdingEntry!)}. Prix actuel : <strong>{fmtPrice(price)}</strong> ({pct((price / round.holdingEntry! - 1) * 100)}).</>}
      </p>

      {!outcome ? (
        <div className="space-y-4 rounded-2xl border border-border bg-surface p-4">
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Ta décision">
            {options.map((o) => (
              <button key={o.id} onClick={() => setChoice(o.id)} aria-pressed={choice === o.id}
                className={cn("rounded-xl border p-3 font-semibold", choice === o.id ? "border-violet bg-violet/20" : "border-border hover:border-violet/60")}>
                {o.label}
              </button>
            ))}
          </div>
          {exposed && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={useSl} onChange={(e) => setUseSl(e.target.checked)} /> Stop-loss (−%)</label>
                <Input aria-label="Stop-loss en %" inputMode="decimal" value={sl} disabled={!useSl} onChange={(e) => setSl(e.target.value)} />
              </div>
              <div className="space-y-1">
                <span className="text-sm">Take-profit (+%)</span>
                <Input aria-label="Take-profit en %" inputMode="decimal" value={tp} onChange={(e) => setTp(e.target.value)} />
              </div>
            </div>
          )}
          <Button className="w-full" disabled={!choice} onClick={validate} data-testid="validate">Valider et révéler la suite</Button>
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-border bg-surface p-4" role="status" data-testid="round-outcome">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-display text-2xl font-bold">{outcome.score} / 100</p>
            <p className="text-sm text-muted-foreground">Risque {outcome.riskScore}/40 · Décision {outcome.decisionScore}/60</p>
          </div>
          <p className="text-sm">
            Marché sur la suite : <span className={outcome.marketPct >= 0 ? "text-gain" : "text-loss"}>{pct(outcome.marketPct)}</span>
            {" "}(plus bas {pct(-outcome.maxDrawdownPct)}, plus haut {pct(outcome.maxRunupPct)})
            {exposed && <> · ton résultat : <span className={outcome.returnPct >= 0 ? "text-gain" : "text-loss"}>{pct(outcome.returnPct)}</span></>}
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{outcome.feedback.map((f) => <li key={f}>{f}</li>)}</ul>
          {analysis && (
            <div className="space-y-3 border-t border-border pt-3 text-sm" data-testid="correction">
              <h3 className="font-display text-lg font-bold">Correction</h3>
              <div className="space-y-1">
                <p className="font-semibold">1. Ce que le graphique montrait avant de décider</p>
                <ul className="list-disc space-y-1 pl-5 text-muted-foreground">{analysis.reading.map((r) => <li key={r}>{r}</li>)}</ul>
              </div>
              <div className="space-y-1">
                <p className="font-semibold">2. Où placer le stop-loss et le take-profit</p>
                <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                  <li><span className="font-semibold text-[#F5A524]">Stop-loss à −{analysis.plan.slPct.toFixed(1).replace(".", ",")} %</span> ({fmtPrice(analysis.plan.slPrice)}) : {analysis.plan.slWhy}.</li>
                  <li><span className="font-semibold text-violet-soft">Take-profit à +{analysis.plan.tpPct.toFixed(1).replace(".", ",")} %</span> ({fmtPrice(analysis.plan.tpPrice)}) : {analysis.plan.tpWhy}.</li>
                  <li>Ratio risque/rendement : {analysis.plan.rr.toFixed(1).replace(".", ",")}. En dessous de 1,5, le trade ne vaut en général pas le risque.</li>
                  <li>Ton plan : {exposed ? <>stop {plan.slPct ? `−${String(plan.slPct).replace(".", ",")} %` : "aucun"}, objectif {plan.tpPct ? `+${String(plan.tpPct).replace(".", ",")} %` : "aucun"}.</> : "pas de position, donc pas de stop à poser."}</li>
                </ul>
              </div>
              <div className="space-y-1">
                <p className="font-semibold">3. Ce qui s&apos;est passé ensuite</p>
                <ul className="list-disc space-y-1 pl-5 text-muted-foreground">{analysis.hindsight.map((h) => <li key={h}>{h}</li>)}</ul>
              </div>
              <p className="text-xs text-muted-foreground">Les lignes orange et violette sur le graphique montrent le plan modèle. C&apos;est une méthode d&apos;apprentissage simple, pas un conseil en investissement.</p>
            </div>
          )}
          <Button onClick={next} data-testid="next-round">{i + 1 < ROUNDS ? "Manche suivante" : "Voir le score"}</Button>
        </div>
      )}
    </div>
  )
}
