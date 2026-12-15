import type { NextRequest } from "next/server"
import { getMarketProvider } from "@/lib/market"
import { bad, rateLimited, respond } from "../respond"

export async function GET(req: NextRequest) {
  const limited = rateLimited(req)
  if (limited) return limited
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim()
  if (q.length < 2 || q.length > 64) return bad("Recherche : 2 à 64 caractères.")
  return respond(await getMarketProvider().search(q), 10)
}
