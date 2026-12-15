import type { MarketResult, TokenPair } from "@/lib/market/types"
import { buildReport, HELP, parseQuery } from "./report"

/** Subset of a Telegram Update (https://core.telegram.org/bots/api#update) the bot reads. */
export interface TgUpdate {
  message?: { message_id: number; chat: { id: number; type: string }; text?: string }
}

export interface BotDeps {
  search: (q: string) => Promise<MarketResult<TokenPair[]>>
  send: (chatId: number, html: string, replyTo?: number) => Promise<void>
  appUrl: string
}

/** Returns the text to reply with, or null when the bot should stay silent (e.g. chatter in a group). */
export async function replyFor(update: TgUpdate, deps: Pick<BotDeps, "search" | "appUrl">): Promise<string | null> {
  const msg = update.message
  const text = msg?.text?.trim()
  if (!msg || !text) return null
  const isPrivate = msg.chat.type === "private"
  const cmd = text.match(/^\/(\w+)(?:@\w+)?\s*([\s\S]*)$/)
  let arg: string
  if (cmd) {
    const name = cmd[1].toLowerCase()
    if (name === "start" || name === "aide" || name === "help") return HELP
    if (name !== "check" && name !== "verifier" && name !== "scan") return isPrivate ? HELP : null
    arg = cmd[2].trim()
    if (!arg) return "Donne-moi une adresse, un lien DexScreener ou un ticker. Exemple : <code>/check BONK</code>"
  } else {
    if (!isPrivate) return null
    arg = text
  }
  const q = parseQuery(arg)
  if (!q) return "Je n'ai pas compris. Envoie une adresse de token, un lien DexScreener ou un ticker (lettres et chiffres)."
  const r = await deps.search(q.value)
  if (!r.ok) return "DexScreener ne répond pas pour le moment. Réessaie dans une minute."
  return buildReport(q, r.data, deps.appUrl)
}

export async function handleUpdate(update: TgUpdate, deps: BotDeps) {
  const reply = await replyFor(update, deps)
  if (reply && update.message) await deps.send(update.message.chat.id, reply, update.message.message_id)
}

export async function telegramApi(token: string, method: string, body: unknown) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  })
  return (await res.json().catch(() => ({ ok: false }))) as { ok: boolean; description?: string; result?: unknown }
}
