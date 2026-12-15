"use client"

import { useDeferredValue, useEffect, useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { CAT_LABEL, GLOSSARY, GLOSSARY_BY_SLUG, searchGlossary, type GlossaryCat } from "@/content/glossary"
import { cn } from "@/lib/utils"

export function Lexicon() {
  const [q, setQ] = useState("")
  const [cat, setCat] = useState<GlossaryCat | null>(null)
  const dq = useDeferredValue(q)
  const results = searchGlossary(dq, cat)
  const [highlight, setHighlight] = useState<string | null>(null)

  useEffect(() => {
    const go = () => {
      const h = decodeURIComponent(location.hash.slice(1))
      if (!h || !GLOSSARY_BY_SLUG.has(h)) return
      setQ(""); setCat(null); setHighlight(h)
      requestAnimationFrame(() => document.getElementById(h)?.scrollIntoView({ block: "center" }))
    }
    go()
    window.addEventListener("hashchange", go)
    return () => window.removeEventListener("hashchange", go)
  }, [])

  return (
    <div className="space-y-4">
      <div className="sticky top-14 z-10 space-y-3 bg-background/95 py-2 backdrop-blur">
        <div className="relative">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Chercher parmi ${GLOSSARY.length} termes (ex. slippage, rug, FDV…)`} className="h-11 pl-9" aria-label="Rechercher un terme" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par catégorie">
          <Chip active={!cat} onClick={() => setCat(null)}>Tout</Chip>
          {(Object.keys(CAT_LABEL) as GlossaryCat[]).map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(cat === c ? null : c)}>{CAT_LABEL[c]}</Chip>)}
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">{results.length} résultat(s)</p>
      </div>
      <dl className="grid gap-3">
        {results.map((t) => (
          <div key={t.slug} id={t.slug} className={cn("scroll-mt-40 rounded-xl border bg-card p-4 transition", highlight === t.slug && "border-violet ring-2 ring-violet/40")} data-testid="term">
            <dt className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display text-lg font-bold">{t.term}</span>
              <span className="text-xs text-muted-foreground">{CAT_LABEL[t.cat]}{t.aliases.length > 0 && ` · aussi : ${t.aliases.join(", ")}`}</span>
            </dt>
            <dd className="mt-1 space-y-2 text-sm">
              <p>{t.def}</p>
              {t.example && <p className="rounded-lg bg-surface p-2 text-muted-foreground"><span className="font-semibold text-foreground">Exemple : </span>{t.example}</p>}
              {t.related.length > 0 && (
                <p className="flex flex-wrap gap-1.5 text-xs">
                  <span className="text-muted-foreground">Liés :</span>
                  {t.related.map((r) => {
                    const rt = GLOSSARY_BY_SLUG.get(r)
                    return rt ? <a key={r} href={`#${r}`} className="rounded-full bg-surface-2 px-2 py-0.5 hover:text-violet-soft">{rt.term}</a> : null
                  })}
                </p>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-pressed={active} onClick={onClick} className={cn("rounded-full border px-3 py-1 text-xs transition", active ? "border-violet bg-violet/15 text-foreground" : "text-muted-foreground hover:text-foreground")}>{children}</button>
}
