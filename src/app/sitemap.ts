import type { MetadataRoute } from "next"
import { LEVELS } from "@/lib/logic/levels"

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rugproof-nine.vercel.app"

/** Public, indexable pages only (no personal pages such as the profile or dashboard). */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/onboarding", "/formation", ...LEVELS.map((l) => `/formation/${l}`),
    "/anti-arnaques", "/lexique", "/jeux", "/jeux/entree-ou-pas", "/jeux/replay", "/jeux/calcul-position", "/jeux/scam-ou-pas", "/jeux/labo-bots",
    "/trading", "/legal/mentions-legales", "/legal/cgu", "/legal/confidentialite", "/legal/risques",
  ]
  return paths.map((p) => ({ url: `${SITE}${p}`, changeFrequency: p === "/" ? "weekly" : "monthly", priority: p === "/" ? 1 : 0.6 }))
}
