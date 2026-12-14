import type { Metadata, Viewport } from "next"
import { Inter, Space_Grotesk } from "next/font/google"
import "./globals.css"

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" })
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"], display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Rugproof — Apprends le memecoin sans te faire rug", template: "%s · Rugproof" },
  description:
    "Formation gratuite au trading de memecoins en argent 100 % fictif : 3 niveaux, module anti-arnaques, mini-jeux et compte démo en temps réel. Apprendre à comprendre et à limiter ses pertes.",
  applicationName: "Rugproof",
  appleWebApp: { capable: true, title: "Rugproof", statusBarStyle: "black-translucent" },
  openGraph: { type: "website", locale: "fr_FR", siteName: "Rugproof" },
}

export const viewport: Viewport = {
  themeColor: "#0B0F17",
  colorScheme: "dark",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`dark ${inter.variable} ${spaceGrotesk.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
