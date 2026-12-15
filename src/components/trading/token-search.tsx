"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { searchPairs, pairHref } from "@/lib/market/client"
import { POPULAR } from "@/lib/market/popular"
import { useQuotes } from "@/lib/quotes-store"
import { quoteKey } from "@/lib/trading-store"
import { CHAIN_LABEL, type TokenPair } from "@/lib/market/types"
import { cn, fmtCompact, fmtPct, fmtPrice } from "@/lib/utils"
import { PairBadges } from "./pair-badges"

function Row({ p }: { p: TokenPair }) {
  const ch = p.priceChange.h24
  return (
    <li>
      <Link href={pairHref(p)} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3 hover:border-violet/60" data-testid="pair-row">
        <div className="min-w-0">
          <p className="truncate font-semibold">{p.baseToken.symbol} <span className="text-xs font-normal text-muted-foreground">/{p.quoteSymbol} · {CHAIN_LABEL[p.chainId]} · {p.dexId}</span></p>
          <p className="text-xs text-muted-foreground">Liquidité {fmtCompact(p.liquidityUsd)} $ · Vol. 24 h {fmtCompact(p.volume24h)} $ · MC {fmtCompact(p.marketCap ?? p.fdv)} $</p>
          <PairBadges pair={p} />
        </div>
        <div className="shrink-0 text-right">
          <p className="font-semibold">{fmtPrice(p.priceUsd)}</p>
          {ch != null && <p className={cn("text-xs", ch >= 0 ? "text-gain" : "text-loss")}>{fmtPct(ch, 1)}</p>}
        </div>
      </Link>
    </li>
  )
}

export function TokenSearch() {
  const [q, setQ] = useState("")
  const [results, setResults] = useState<TokenPair[] | null>(null)
  const [state, setState] = useState<"idle" | "loading" | "error">("idle")
  const pairs = useQuotes((s) => s.pairs)
  const popular = POPULAR.map((p) => pairs[quoteKey(p.chainId, p.pairAddress)]).filter(Boolean)

  useEffect(() => {
    const query = q.trim()
    if (query.length < 2) return
    let cancelled = false
    const t = window.setTimeout(async () => {
      setState("loading")
      const r = await searchPairs(query)
      if (cancelled) return
      setResults(r ? r.data : [])
      setState(r ? "idle" : "error")
    }, 350)
    return () => { cancelled = true; window.clearTimeout(t) }
  }, [q])

  const showResults = q.trim().length >= 2

  return (
    <section id="recherche" className="scroll-mt-24 space-y-3" aria-labelledby="search-title">
      <h2 id="search-title" className="font-display text-lg font-bold">Trouver un token</h2>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" aria-label="Rechercher un token par nom, symbole ou adresse" placeholder="Nom, symbole ou adresse (ex. BONK)" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {showResults ? (
        <>
          {state === "loading" && <p className="text-sm text-muted-foreground">Recherche…</p>}
          {state === "error" && <p className="text-sm text-warn">Recherche indisponible pour le moment.</p>}
          {results && !results.length && state === "idle" && <p className="text-sm text-muted-foreground">Aucune paire trouvée.</p>}
          <ul className="space-y-2">{results?.map((p) => <Row key={`${p.chainId}:${p.pairAddress}`} p={p} />)}</ul>
          <p className="text-xs text-muted-foreground">Un résultat de recherche n&apos;est pas une recommandation. N&apos;importe qui peut créer un token avec un nom connu : vérifie toujours l&apos;adresse du contrat.</p>
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">Tokens Solana liquides et anciens, pour t&apos;entraîner dans des conditions réalistes. Ce n&apos;est pas une sélection d&apos;investissement.</p>
          <ul className="space-y-2" data-testid="popular-list">
            {popular.length ? popular.map((p) => <Row key={p.pairAddress} p={p} />) : POPULAR.map((p) => (
              <li key={p.pairAddress} className="h-[74px] animate-pulse rounded-xl bg-surface" aria-hidden />
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
