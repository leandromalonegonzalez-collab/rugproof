"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, GraduationCap, Gamepad2, LineChart, CandlestickChart, BookOpen, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

export const NAV = [
  { href: "/dashboard", label: "Accueil", icon: Home },
  { href: "/formation", label: "Formation", icon: GraduationCap },
  { href: "/anti-arnaques", label: "Anti-arnaques", icon: ShieldCheck },
  { href: "/jeux", label: "Jeux", icon: Gamepad2 },
  { href: "/trading", label: "Démo", icon: LineChart },
  { href: "/trading/graphique", label: "Graphique", icon: CandlestickChart },
  { href: "/lexique", label: "Lexique", icon: BookOpen },
]

function isActive(path: string, href: string) {
  if (href === "/trading") return path === "/trading" || (path.startsWith("/trading/") && !path.startsWith("/trading/graphique"))
  return path === href || path.startsWith(href + "/")
}

export function SideNav() {
  const path = usePathname()
  return (
    <nav aria-label="Navigation de l'application" className="sticky top-20 hidden w-52 shrink-0 flex-col gap-1 self-start md:flex">
      {NAV.map((n) => {
        const active = isActive(path, n.href)
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:bg-surface-2 hover:text-foreground",
              active && "bg-surface-2 font-semibold text-foreground"
            )}
          >
            <n.icon className={cn("size-4", active && "text-gain")} aria-hidden />
            {n.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function BottomNav() {
  const path = usePathname()
  const items = NAV.filter((n) => n.href !== "/anti-arnaques")
  return (
    <nav aria-label="Navigation mobile" className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-6">
        {items.map((n) => {
          const active = isActive(path, n.href)
          return (
            <li key={n.href}>
              <Link href={n.href} aria-current={active ? "page" : undefined} className={cn("flex flex-col items-center gap-0.5 py-2 text-[10px] text-muted-foreground", active && "text-gain")}>
                <n.icon className="size-5" aria-hidden />
                {n.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
