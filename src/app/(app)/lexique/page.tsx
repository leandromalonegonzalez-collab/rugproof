import type { Metadata } from "next"
import { Lexicon } from "@/components/lexicon/lexicon"
import { GLOSSARY } from "@/content/glossary"

export const metadata: Metadata = { title: "Lexique crypto & memecoins", description: `${GLOSSARY.length} termes expliqués simplement : ATH, FUD, slippage, rug pull, FDV, jeet…` }

export default function LexiquePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl font-bold">Lexique</h1>
        <p className="text-muted-foreground">{GLOSSARY.length} termes de finance, de marché, de crypto et d&apos;argot memecoin, expliqués simplement.</p>
      </div>
      <Lexicon />
    </div>
  )
}
