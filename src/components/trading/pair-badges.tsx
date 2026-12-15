import type { TokenPair } from "@/lib/market/types"
import { pairFlags } from "@/lib/logic/risk"

export { pairFlags }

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
