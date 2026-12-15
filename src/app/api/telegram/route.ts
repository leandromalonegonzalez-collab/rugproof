import type { NextRequest } from "next/server"
import { getMarketProvider } from "@/lib/market"
import { handleUpdate, telegramApi, type TgUpdate } from "@/lib/telegram/bot"

/**
 * Telegram webhook. Telegram sends each update here with the secret we registered in setWebhook;
 * anything without it is rejected. We always answer 200 so Telegram doesn't retry a failed update forever.
 */
export async function POST(req: NextRequest) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (!token || !secret) return new Response("bot not configured", { status: 503 })
  if (req.headers.get("x-telegram-bot-api-secret-token") !== secret) return new Response("forbidden", { status: 403 })

  let update: TgUpdate
  try {
    update = await req.json()
  } catch {
    return new Response("ok")
  }
  try {
    await handleUpdate(update, {
      search: (q) => getMarketProvider().search(q),
      appUrl: process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin,
      send: async (chatId, html, replyTo) => {
        await telegramApi(token, "sendMessage", {
          chat_id: chatId,
          text: html,
          parse_mode: "HTML",
          link_preview_options: { is_disabled: true },
          ...(replyTo ? { reply_parameters: { message_id: replyTo, allow_sending_without_reply: true } } : {}),
        })
      },
    })
  } catch (e) {
    console.error("telegram update failed", e)
  }
  return new Response("ok")
}
