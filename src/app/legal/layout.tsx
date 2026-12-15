import Link from "next/link"
import { Logo } from "@/components/brand/logo"
import { SiteFooter } from "@/components/layout/site-footer"

export default function LegalLayout({ children }: LayoutProps<"/legal">) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-3xl items-center px-4"><Link href="/" aria-label="Rugproof, accueil"><Logo className="text-lg" /></Link></div>
      </header>
      <main className="legal mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 py-10 text-[15px] leading-relaxed [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:pt-4 [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_a]:text-violet-soft [&_a]:underline">
        {children}
        <nav className="flex flex-wrap gap-4 border-t pt-6 text-sm" aria-label="Pages légales">
          <Link href="/legal/mentions-legales">Mentions légales</Link>
          <Link href="/legal/cgu">CGU</Link>
          <Link href="/legal/confidentialite">Confidentialité</Link>
          <Link href="/legal/risques">Avertissement sur les risques</Link>
        </nav>
      </main>
      <SiteFooter />
    </>
  )
}
