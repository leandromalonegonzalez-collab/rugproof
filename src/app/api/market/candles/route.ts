import type { NextRequest } from "next/server"
import { getMarketProvider } from "@/lib/market"
import { isAddress, isChain, TIMEFRAMES, type Timeframe } from "@/lib/market/types"
import { bad, rateLimited, respond } from "../respond"

export async function GET(req: NextRequest) {
  const limited = rateLimited(req)
  if (limited) return limited
  const sp = req.nextUrl.searchParams
  const chain = sp.get("chain") ?? ""
  const pair = sp.get("pair") ?? ""
  const tf = (sp.get("tf") ?? "1h") as Timeframe
  if (!isChain(chain) || !isAddress(pair) || !TIMEFRAMES.includes(tf)) return bad("Paramètres invalides.")
  return respond(await getMarketProvider().getCandles(chain, pair, tf), tf === "5m" ? 30 : 60)
}
