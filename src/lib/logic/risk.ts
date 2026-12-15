import type { TokenPair } from "@/lib/market/types"

export type RiskFlag = { text: string; tone: "loss" | "warn" }

/** Quick risk flags derived from public pool data. Not a safety guarantee. Shared by the app UI and the Telegram bot. */
export function pairFlags(p: TokenPair, now = Date.now()): RiskFlag[] {
  const flags: RiskFlag[] = []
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
