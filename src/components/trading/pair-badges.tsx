import type { TokenPair } from "@/lib/market/types"

/** Quick risk flags derived from public pool data. Not a safety guarantee. */
export function pairFlags(p: TokenPair, now = Date.now()) {
  const flags: { text: string; tone: "loss" | "warn" }[] = []
  const ageH = p.pairCreatedAt ? (now - p.pairCreatedAt) / 3_600_000 : null
  if (p.liquidityUsd == null) flags.push({ text: "Liquidité inconnue", tone: "warn" })
  else if (p.liquidityUsd < 20_000) flags.push({ text: "Liquidité < 20 k$", tone: "loss" })
  else if (p.liquidityUsd < 100_000) flags.push({ text: "Liquidité faible", tone: "warn" })
  if (p.volume24h != null && p.volume24h < 1_000) flags.push({ text: "Presque aucun échange en 24 h", tone: "loss" })
  if (ageH != null && ageH < 24) flags.push({ text: "Pool < 24 h", tone: "loss" })
  else if (ageH != null && ageH < 24 * 7) flags.push({ text: "Pool < 7 jours", tone: "warn" })
  if (p.priceChange.h24 != null && Math.abs(p.priceChange.h24) > 100) flags.push({ text: "Variation 24 h extrême", tone: "warn" })
  if (p.txns24h && p.txns24h.buys > 0 && p.txns24h.sells / p.txns24h.buys < 0.15) flags.push({ text: "Très peu de ventes (honeypot ?)", tone: "loss" })
  return flags
}

export function PairBadges({ pair }: { pair: TokenPair }) {
  const flags = pairFlags(pair)
  if (!flags.length) return null
  return (
    <span className="flex flex-wrap gap-1">
      {flags.map((f) => (
        <span key={f.text} className={f.tone === "loss" ? "rounded bg-loss/15 px-1.5 py-0.5 text-[11px] text-loss" : "rounded bg-warn/15 px-1.5 py-0.5 text-[11px] text-warn"}>{f.text}</span>
      ))}
    </span>
  )
}
