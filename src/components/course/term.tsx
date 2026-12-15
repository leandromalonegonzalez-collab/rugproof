"use client"

import Link from "next/link"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { findTerm } from "@/content/glossary"

export function TermLink({ text, refName }: { text: string; refName: string }) {
  const t = findTerm(refName)
  if (!t) return <>{text}</>
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="cursor-help rounded-sm text-inherit underline decoration-violet decoration-dotted decoration-2 underline-offset-4 hover:text-violet-soft" data-term={t.slug}>
          {text}
        </button>
      </PopoverTrigger>
      <PopoverContent>
        <p className="font-display font-bold">{t.term}</p>
        <p className="mt-1 text-muted-foreground">{t.def}</p>
        {t.example && <p className="mt-2 rounded-lg bg-surface p-2 text-xs"><span className="font-semibold">Ex. </span>{t.example}</p>}
        <Link href={`/lexique#${t.slug}`} className="mt-2 inline-block text-xs text-violet-soft hover:underline">Voir dans le lexique →</Link>
      </PopoverContent>
    </Popover>
  )
}
