import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const fmtUsd = (n: number, digits = 2) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", maximumFractionDigits: digits, minimumFractionDigits: Math.min(digits, 2) }).format(n)

export function fmtPrice(n: number) {
  if (!isFinite(n)) return "—"
  if (n === 0) return "0 $"
  if (Math.abs(n) >= 1) return fmtUsd(n, 4)
  // small memecoin prices: keep 4 significant digits
  const digits = Math.min(12, Math.max(2, -Math.floor(Math.log10(Math.abs(n))) + 3))
  return fmtUsd(n, digits)
}

export function fmtCompact(n: number | null | undefined) {
  if (n == null || !isFinite(n)) return "—"
  return new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 2 }).format(n)
}

export const fmtPct = (n: number, digits = 2) =>
  `${n > 0 ? "+" : ""}${n.toFixed(digits).replace(".", ",")} %`
