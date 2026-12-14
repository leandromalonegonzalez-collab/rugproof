import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { TokenView } from "@/components/trading/token-view"
import { isAddress, isChain } from "@/lib/market/types"
import { POPULAR } from "@/lib/market/popular"

export const metadata: Metadata = { title: "Token · compte démo" }

export function generateStaticParams() {
  return POPULAR.map((p) => ({ chain: p.chainId, pair: p.pairAddress }))
}

export default async function TokenPage({ params }: PageProps<"/trading/[chain]/[pair]">) {
  const { chain, pair } = await params
  if (!isChain(chain) || !isAddress(pair)) notFound()
  return <TokenView chainId={chain} pairAddress={pair} />
}
