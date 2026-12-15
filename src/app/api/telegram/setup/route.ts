import type { NextRequest } from "next/server"
import { telegramApi } from "@/lib/telegram/bot"

/**
 * One-off setup: open /api/telegram/setup?key=<TELEGRAM_WEBHOOK_SECRET> once after deploying.
 * Registers this deployment's webhook and the bot's command menu with Telegram.
 */
export async function GET(req: NextRequest) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (!token || !secret) return Response.json({ ok: false, error: "TELEGRAM_BOT_TOKEN ou TELEGRAM_WEBHOOK_SECRET manquant" }, { status: 503 })
  if (req.nextUrl.searchParams.get("key") !== secret) return Response.json({ ok: false, error: "clé invalide" }, { status: 403 })

  const base = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin
  const webhook = await telegramApi(token, "setWebhook", {
    url: `${base}/api/telegram`,
    secret_token: secret,
    allowed_updates: ["message"],
    drop_pending_updates: true,
  })
  const commands = await telegramApi(token, "setMyCommands", {
    commands: [
      { command: "check", description: "Analyser un token (adresse, lien ou ticker)" },
      { command: "aide", description: "Ce que je vérifie" },
    ],
  })
  const me = await telegramApi(token, "getMe", {})
  return Response.json({ ok: webhook.ok && commands.ok, webhook, commands, bot: me.result ?? null })
}
