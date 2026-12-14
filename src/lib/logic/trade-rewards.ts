import type { Fill } from "./trading"
import { XP } from "./levels"

/** Badges and XP earned from demo trading. Pure: returns what to award given the full history. */
export function tradeRewards(history: Fill[], newFills: Fill[], owned: string[]) {
  const badges: string[] = []
  const buys = history.filter((f) => f.side === "buy")
  if (buys.length >= 1 && !owned.includes("first-trade")) badges.push("first-trade")
  if (buys.filter((f) => f.hadStopLoss).length >= 10 && !owned.includes("stop-loss-hero")) badges.push("stop-loss-hero")
  if (buys.filter((f) => f.reason.trim().length >= 10).length >= 5 && !owned.includes("journal-5")) badges.push("journal-5")
  // XP rewards discipline (a written reason + a stop-loss), never profit.
  const xp = newFills.filter((f) => f.side === "buy" && f.hadStopLoss && f.reason.trim().length >= 10).length * XP.journalEntry
  return { badges, xp }
}
