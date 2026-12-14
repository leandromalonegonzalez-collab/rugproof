import type { NextRequest } from "next/server"
import { getMarketProvider } from "@/lib/market"
import { isAddress, isChain } from "@/lib/market/types"
import { bad, respond } from "../respond"

export async function GET(req: NextRequest) {
  const chain = req.nextUrl.searchParams.get("chain") ?? ""
  const ids = (req.nextUrl.searchParams.get("ids") ?? "").split(",").map((s) => s.trim()).filter(Boolean)
  if (!isChain(chain)) return bad("Chaîne inconnue.")
  if (!ids.length || ids.length > 30 || !ids.every(isAddress)) return bad("Adresses de paires invalides.")
  return respond(await getMarketProvider().getPairs(chain, ids), 5)
}
