/** « Calcul de position » — how many dollars to put in so that hitting the stop loses exactly X % of capital. */
export interface CalcQuestion { capital: number; riskPct: number; entry: number; stop: number; answer: number }

const pick = <T,>(arr: T[], rand: () => number) => arr[Math.floor(rand() * arr.length)]

export function makeCalcQuestion(rand: () => number): CalcQuestion {
  const capital = pick([500, 800, 1000, 1500, 2000, 2500, 5000, 10000], rand)
  const riskPct = pick([0.5, 1, 1, 1, 2], rand)
  const entry = pick([0.0004, 0.002, 0.015, 0.08, 0.5, 1.2, 4], rand)
  const stopPct = pick([5, 8, 10, 12.5, 20, 25], rand)
  const stop = Number((entry * (1 - stopPct / 100)).toPrecision(6))
  const answer = (capital * riskPct / 100) / ((entry - stop) / entry)
  return { capital, riskPct, entry, stop, answer }
}

/** Accept answers within ±5 % (rounding by hand is fine, the method is what counts). */
export function checkCalc(q: CalcQuestion, value: number) {
  if (!Number.isFinite(value) || value <= 0) return false
  return Math.abs(value - q.answer) / q.answer <= 0.05
}

export function calcExplanation(q: CalcQuestion) {
  const riskUsd = q.capital * q.riskPct / 100
  const stopPct = (q.entry - q.stop) / q.entry * 100
  return `Risque max = ${q.riskPct} % × ${q.capital} $ = ${riskUsd.toFixed(2)} $. Distance au stop = ${stopPct.toFixed(1)} %. Taille = ${riskUsd.toFixed(2)} ÷ ${(stopPct / 100).toFixed(3)} ≈ ${q.answer.toFixed(0)} $.`
}
