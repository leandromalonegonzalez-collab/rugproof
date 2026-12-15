import type { TokenPair } from "@/lib/market/types"
import { CHAIN_LABEL } from "@/lib/market/types"
import { pairFlags, type RiskFlag } from "@/lib/logic/risk"

/** What the user typed, reduced to something DexScreener search understands. */
export type Query = { kind: "address" | "text"; value: string }

export function parseQuery(raw: string): Query | null {
  let s = raw.trim()
  // A DexScreener / GeckoTerminal / Birdeye link: keep the last path segment (pair or token address).
  const url = s.match(/^https?:\/\/\S+/i)
  if (url) {
    try {
      const seg = new URL(url[0]).pathname.split("/").filter(Boolean).pop() ?? ""
      s = seg
    } catch {
      return null
    }
  }
  s = s.replace(/^\$/, "").trim()
  if (!s || s.length > 64) return null
  if (/^(0x[a-fA-F0-9]{40}|[1-9A-HJ-NP-Za-km-z]{32,44})$/.test(s)) return { kind: "address", value: s }
  if (!/^[\p{L}\p{N} ._-]{1,32}$/u.test(s)) return null
  return { kind: "text", value: s }
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export function usd(n: number | null) {
  if (n == null) return "?"
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)} Md$`
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)} M$`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)} k$`
  if (n >= 1) return `${n.toFixed(0)} $`
  return `${n.toPrecision(3)} $`
}

function age(ms: number | null, now: number) {
  if (!ms) return "?"
  const h = (now - ms) / 3_600_000
  if (h < 1) return "moins d'1 h"
  if (h < 48) return `${Math.floor(h)} h`
  const d = h / 24
  return d < 60 ? `${Math.floor(d)} jours` : `${Math.floor(d / 30)} mois`
}

/** Token-level signals the app's pool badges don't cover. */
export function extraFlags(p: TokenPair): RiskFlag[] {
  const out: RiskFlag[] = []
  if (!p.websites.length && !p.socials.length) out.push({ text: "Aucun site ni réseau social déclaré", tone: "warn" })
  const cap = p.fdv ?? p.marketCap
  if (cap != null && p.liquidityUsd != null && p.liquidityUsd > 0 && p.liquidityUsd < 500_000 && cap / p.liquidityUsd > 100)
    out.push({ text: "Valorisation énorme par rapport à la liquidité (prix facile à faire chuter)", tone: "warn" })
  return out
}

/** Pick the pair that matches the query, and the other tokens using the same ticker (possible copies). */
export function pickPair(q: Query, pairs: TokenPair[]) {
  if (q.kind === "address") {
    const a = q.value.toLowerCase()
    const pair = pairs.find((p) => p.baseToken.address.toLowerCase() === a) ?? pairs.find((p) => p.pairAddress.toLowerCase() === a) ?? null
    return { pair, sameTicker: [] as TokenPair[] }
  }
  const sym = q.value.toLowerCase()
  const exact = pairs.filter((p) => p.baseToken.symbol.toLowerCase() === sym)
  const pool = exact.length ? exact : pairs
  // `pairs` is already sorted by real 24 h volume: the first one is the most traded.
  return { pair: pool[0] ?? null, sameTicker: exact.slice(1) }
}

export type Verdict = { emoji: string; label: string }

export function verdict(flags: RiskFlag[]): Verdict {
  const loss = flags.filter((f) => f.tone === "loss").length
  const warn = flags.length - loss
  if (loss >= 2) return { emoji: "🔴", label: "Risque très élevé" }
  if (loss === 1 || warn >= 2) return { emoji: "🟠", label: "Prudence" }
  if (warn === 1) return { emoji: "🟡", label: "Quelques points à vérifier" }
  return { emoji: "🟢", label: "Pas de signal évident (ça ne prouve pas que c'est sûr)" }
}

export const DISCLAIMER = "<i>Info éducative, pas un conseil d'investissement. Données publiques DexScreener, qui peuvent être incomplètes.</i>"

export function buildReport(q: Query, pairs: TokenPair[], appUrl: string, now = Date.now()): string {
  const { pair, sameTicker } = pickPair(q, pairs)
  if (!pair) {
    return [
      `Je ne trouve aucun pool pour <b>${esc(q.value)}</b> sur Solana, Ethereum ou Base.`,
      "",
      "Un token introuvable sur DexScreener est soit très récent, soit sans liquidité. Dans les deux cas, prudence maximale.",
      "",
      DISCLAIMER,
    ].join("\n")
  }
  const flags = [...pairFlags(pair, now), ...extraFlags(pair)]
  const v = verdict(flags)
  const t = pair.baseToken
  const lines = [
    `${v.emoji} <b>${esc(t.name)} ($${esc(t.symbol)})</b> · ${CHAIN_LABEL[pair.chainId]}`,
    `<b>${v.label}</b>`,
    "",
    `Liquidité : ${usd(pair.liquidityUsd)}`,
    `Volume 24 h : ${usd(pair.volume24h)}`,
    `Valorisation : ${usd(pair.fdv ?? pair.marketCap)}`,
    `Âge du pool : ${age(pair.pairCreatedAt, now)}`,
  ]
  if (pair.txns24h) lines.push(`Achats / ventes 24 h : ${pair.txns24h.buys} / ${pair.txns24h.sells}`)
  lines.push("")
  if (flags.length) {
    lines.push("<b>Signaux d'alerte</b>")
    for (const f of flags) lines.push(`${f.tone === "loss" ? "❌" : "⚠️"} ${esc(f.text)}`)
  } else lines.push("Aucun des signaux surveillés n'est déclenché.")
  if (sameTicker.length) {
    lines.push("", `⚠️ <b>${sameTicker.length} autre${sameTicker.length > 1 ? "s" : ""} token${sameTicker.length > 1 ? "s" : ""} porte${sameTicker.length > 1 ? "nt" : ""} le même nom.</b> J'ai analysé le plus échangé. Les copies d'un token connu sont une arnaque classique : vérifie l'adresse officielle.`)
  }
  lines.push("", `Adresse : <code>${esc(t.address)}</code>`)
  if (pair.url) lines.push(`<a href="${esc(pair.url)}">Voir sur DexScreener</a> · <a href="${esc(appUrl)}">Apprendre avec Rugproof</a>`)
  lines.push("", DISCLAIMER)
  return lines.join("\n")
}

export const HELP = [
  "🛡️ <b>Rugproof Alertes</b>",
  "",
  "Envoie-moi l'adresse d'un token, un lien DexScreener ou un ticker (ex. <code>BONK</code>). Je vérifie les signaux d'arnaque classiques :",
  "• liquidité trop faible",
  "• presque aucun échange réel",
  "• pool tout neuf",
  "• beaucoup d'achats mais presque pas de ventes (honeypot possible)",
  "• copies d'un token connu sous le même nom",
  "",
  "Dans un groupe, utilise <code>/check adresse</code>.",
  "",
  "Je ne donne jamais de conseil d'achat, je ne demande jamais ta clé privée ni ta phrase secrète. Si quelqu'un te les demande au nom de Rugproof, c'est une arnaque.",
].join("\n")
