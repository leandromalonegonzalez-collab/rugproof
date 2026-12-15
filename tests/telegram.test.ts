import { describe, expect, it } from "vitest"
import type { TokenPair } from "@/lib/market/types"
import { buildReport, parseQuery, pickPair, verdict } from "@/lib/telegram/report"
import { replyFor } from "@/lib/telegram/bot"

const NOW = 1_800_000_000_000
const pair = (o: Partial<TokenPair> & { sym?: string; addr?: string }): TokenPair => ({
  chainId: "solana", dexId: "raydium", pairAddress: "PAIR" + (o.addr ?? "x"), url: "https://dexscreener.com/solana/p",
  baseToken: { address: o.addr ?? "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", name: o.sym ?? "Bonk", symbol: o.sym ?? "Bonk" },
  quoteSymbol: "SOL", priceUsd: 0.00002, liquidityUsd: 5_000_000, volume24h: 2_000_000, marketCap: 1e9, fdv: 1e9,
  priceChange: { m5: 0, h1: 0, h24: 3 }, txns24h: { buys: 5000, sells: 4800 }, pairCreatedAt: NOW - 400 * 86_400_000,
  imageUrl: null, websites: ["https://bonkcoin.com"], socials: [], ...o,
})

describe("parseQuery", () => {
  it("reads addresses, tickers and DexScreener links", () => {
    expect(parseQuery("DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263")).toEqual({ kind: "address", value: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263" })
    expect(parseQuery("0x6982508145454Ce325dDbE47a25d4ec3d2311933")?.kind).toBe("address")
    expect(parseQuery("$BONK")).toEqual({ kind: "text", value: "BONK" })
    expect(parseQuery("https://dexscreener.com/solana/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263")?.kind).toBe("address")
    expect(parseQuery("<script>")).toBeNull()
  })
})

describe("report", () => {
  it("flags a fake copy: tiny liquidity, no volume, new pool, no sells", () => {
    const scam = pair({ sym: "BONK", addr: "Fake1111111111111111111111111111111111111", liquidityUsd: 3000, volume24h: 12, pairCreatedAt: NOW - 3_600_000, txns24h: { buys: 40, sells: 1 }, websites: [] })
    const text = buildReport({ kind: "address", value: scam.baseToken.address }, [scam], "https://app", NOW)
    expect(text).toContain("🔴")
    expect(text).toContain("Presque aucun échange en 24 h")
    expect(text).toContain("honeypot")
    expect(text).toContain("pas un conseil")
  })

  it("analyses the most traded token for a ticker and warns about copies", () => {
    const real = pair({ sym: "BONK" })
    const copy = pair({ sym: "BONK", addr: "Copy1111111111111111111111111111111111111", volume24h: 5 })
    const { pair: picked, sameTicker } = pickPair({ kind: "text", value: "bonk" }, [real, copy])
    expect(picked).toBe(real)
    expect(sameTicker).toHaveLength(1)
    const text = buildReport({ kind: "text", value: "bonk" }, [real, copy], "https://app", NOW)
    expect(text).toContain("🟢")
    expect(text).toContain("1 autre token porte le même nom")
  })

  it("says so when nothing is found", () => {
    expect(buildReport({ kind: "text", value: "zzz" }, [], "https://app", NOW)).toContain("aucun pool")
  })

  it("escapes HTML from token names", () => {
    const text = buildReport({ kind: "text", value: "x" }, [pair({ sym: "x", name: "<b>x</b>" } as never)], "https://app", NOW)
    expect(text).not.toContain("<b>x</b>")
  })

  it("grades verdicts", () => {
    expect(verdict([]).emoji).toBe("🟢")
    expect(verdict([{ text: "a", tone: "loss" }]).emoji).toBe("🟠")
    expect(verdict([{ text: "a", tone: "loss" }, { text: "b", tone: "loss" }]).emoji).toBe("🔴")
  })
})

describe("bot commands", () => {
  const deps = { appUrl: "https://app", search: async () => ({ ok: true as const, data: [pair({})], source: "test" }) }
  const msg = (text: string, type = "private") => ({ message: { message_id: 1, chat: { id: 1, type }, text } })

  it("answers /start with help", async () => {
    expect(await replyFor(msg("/start"), deps)).toContain("Rugproof Alertes")
  })
  it("analyses plain text in private chats", async () => {
    expect(await replyFor(msg("BONK"), deps)).toContain("Liquidité")
  })
  it("ignores chatter in groups but answers /check@bot", async () => {
    expect(await replyFor(msg("salut", "group"), deps)).toBeNull()
    expect(await replyFor(msg("/check@RugproofBot BONK", "group"), deps)).toContain("Liquidité")
  })
  it("reports upstream failure", async () => {
    const down = { appUrl: "x", search: async () => ({ ok: false as const, error: "upstream 500" }) }
    expect(await replyFor(msg("BONK"), down)).toContain("ne répond pas")
  })
})
