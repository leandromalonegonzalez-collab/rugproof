import Link from "next/link"
import {
  ShieldAlert, Gamepad2, LineChart, Skull, Fish, Gift, KeyRound, Megaphone, Crosshair,
  Timer, Clock, BookOpen, ArrowRight, CheckCircle2,
} from "lucide-react"
import { Logo } from "@/components/brand/logo"
import { RiskBanner } from "@/components/layout/risk-banner"
import { SiteFooter } from "@/components/layout/site-footer"
import { Button } from "@/components/ui/button"
import { HeroVisual } from "@/components/landing/hero-visual"
import { Reveal } from "@/components/landing/reveal"

const scams = [
  { icon: Skull, title: "Rug pull", text: "Les devs retirent la liquidité. Ton token ne vaut plus rien en une seconde." },
  { icon: Fish, title: "Honeypot", text: "Tu peux acheter… mais le contrat t'empêche de revendre." },
  { icon: Gift, title: "Faux airdrops", text: "« Connecte ton wallet pour réclamer » = drainer qui vide tout." },
  { icon: KeyRound, title: "Seed phrase", text: "Un faux support te la demande. Personne de légitime ne le fera jamais." },
  { icon: Megaphone, title: "Influenceurs payés", text: "Ils sont payés pour shiller, et vendent sur ton achat." },
  { icon: Crosshair, title: "Snipers & bundles", text: "Quelques wallets raflent l'offre au lancement puis te la revendent." },
]

const levels = [
  { name: "Débutant", color: "text-gain", border: "border-gain/40", items: ["Crypto, blockchain, wallet", "Seed phrase : jamais la partager", "Market cap, liquidité, slippage", "Module anti-arnaques complet"] },
  { name: "Intermédiaire", color: "text-violet-soft", border: "border-violet/40", items: ["Lire une bougie, timeframes", "Supports, résistances, tendance", "Plan de trade & stop-loss", "Psychologie : FOMO, revenge trading"] },
  { name: "Expert", color: "text-warn", border: "border-warn/40", items: ["Analyse on-chain des holders", "Bonding curves & launchpads", "Cycles de narratifs", "Journal & statistiques de performance"] },
]

const games = [
  { icon: Crosshair, title: "Entrée ou pas ?", text: "Le graphique se fige. Achète, attends ou vends, place ton stop-loss… puis la suite se dévoile." },
  { icon: Clock, title: "Replay", text: "Rejoue une journée de marché passée en accéléré avec ton compte démo." },
  { icon: Timer, title: "Calcul de position", text: "Contre la montre : combien acheter pour ne risquer que 1 % de ton capital ?" },
  { icon: ShieldAlert, title: "Scam ou pas ?", text: "Une fiche token, un DM Telegram… à toi de trancher. Explication à chaque fois." },
]

const faqs = [
  { q: "Est-ce que je risque de l'argent réel ?", a: "Non. Tout est fictif : solde démo virtuel, ordres simulés. Rugproof ne te demandera jamais de connecter un wallet, ni ta seed phrase, ni ta clé privée. Si quelqu'un le fait en notre nom, c'est une arnaque." },
  { q: "Est-ce que Rugproof va m'apprendre à gagner de l'argent ?", a: "Non, et personne d'honnête ne peut te le promettre. L'objectif est d'apprendre à comprendre les marchés, à repérer les arnaques et à limiter tes pertes. La majorité des traders de memecoins perdent de l'argent." },
  { q: "C'est vraiment gratuit ?", a: "Oui. Pas d'abonnement, pas de lien d'affiliation vers un exchange, pas de « signaux » payants." },
  { q: "Les prix sont-ils réels ?", a: "Oui : le compte démo utilise des données de marché publiques (DexScreener, GeckoTerminal) en quasi temps réel. Seuls ton solde et tes ordres sont fictifs." },
  { q: "Je n'y connais rien. Par où commencer ?", a: "Par le questionnaire d'onboarding (2 minutes). Il évalue ton niveau, ton rapport au risque et te propose un parcours adapté." },
  { q: "Est-ce un conseil en investissement ?", a: "Non. Rugproof est un contenu éducatif. Aucune information ne constitue une recommandation d'achat ou de vente." },
]

export default function LandingPage() {
  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" aria-label="Accueil Rugproof"><Logo /></Link>
          <nav aria-label="Navigation principale" className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#methode" className="hover:text-foreground">Méthode</a>
            <a href="#jeux" className="hover:text-foreground">Mini-jeux</a>
            <a href="#demo" className="hover:text-foreground">Compte démo</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex"><Link href="/auth/connexion">Connexion</Link></Button>
            <Button asChild size="sm"><Link href="/onboarding">Commencer</Link></Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.18),transparent_60%)]" />
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-24">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-violet/40 bg-violet/10 px-3 py-1 text-xs font-semibold text-violet-soft">
                100 % argent fictif · 100 % gratuit
              </span>
              <h1 className="text-4xl font-bold leading-tight md:text-6xl">
                Apprends le memecoin <span className="text-gain">sans te faire rug.</span>
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground">
                Une formation ludique pour comprendre les memecoins, repérer les arnaques et limiter tes pertes — avant de risquer le moindre euro.
                Leçons courtes, mini-jeux et compte démo branché sur le vrai marché.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg" className="glow-gain">
                  <Link href="/onboarding">Commencer gratuitement <ArrowRight /></Link>
                </Button>
                <Button asChild size="lg" variant="outline"><a href="#methode">Voir la méthode</a></Button>
              </div>
              <RiskBanner />
            </div>
            <HeroVisual />
          </div>
        </section>

        {/* PROBLEME */}
        <section className="border-y bg-surface/40 py-16" aria-labelledby="probleme">
          <div className="mx-auto max-w-6xl px-4">
            <Reveal>
              <h2 id="probleme" className="text-3xl font-bold md:text-4xl">Le problème : le casino est truqué.</h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Sur les memecoins, la volatilité est extrême et les arnaques sont partout. La plupart des débutants perdent avant même de comprendre ce qui leur est arrivé.
              </p>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {scams.map((s, i) => (
                <Reveal key={s.title} delay={i * 0.05}>
                  <div className="h-full rounded-xl border bg-card p-5">
                    <s.icon className="size-6 text-loss" aria-hidden />
                    <h3 className="mt-3 font-semibold">{s.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* METHODE */}
        <section id="methode" className="scroll-mt-20 py-16" aria-labelledby="methode-titre">
          <div className="mx-auto max-w-6xl px-4">
            <Reveal>
              <h2 id="methode-titre" className="text-3xl font-bold md:text-4xl">La méthode : 3 niveaux, un examen pour passer.</h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Leçons de 3 minutes, schémas, mini-quiz. Pour débloquer le niveau suivant : 80 % minimum à l&apos;examen. Pas de raccourci.
              </p>
            </Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {levels.map((l, i) => (
                <Reveal key={l.name} delay={i * 0.08}>
                  <div className={`h-full rounded-xl border ${l.border} bg-card p-6`}>
                    <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Niveau {i + 1}</p>
                    <h3 className={`mt-1 text-2xl font-bold ${l.color}`}>{l.name}</h3>
                    <ul className="mt-4 space-y-2 text-sm">
                      {l.items.map((it) => (
                        <li key={it} className="flex gap-2"><CheckCircle2 className={`mt-0.5 size-4 shrink-0 ${l.color}`} aria-hidden />{it}</li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal>
              <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border bg-card p-5 text-sm">
                <BookOpen className="size-5 text-violet-soft" aria-hidden />
                <span>+ un lexique de plus de 150 termes (ATH, FUD, slippage, jeet…) cliquables dans chaque leçon.</span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* JEUX */}
        <section id="jeux" className="scroll-mt-20 border-y bg-surface/40 py-16" aria-labelledby="jeux-titre">
          <div className="mx-auto max-w-6xl px-4">
            <Reveal>
              <h2 id="jeux-titre" className="text-3xl font-bold md:text-4xl">Des mini-jeux qui notent tes décisions, pas ta chance.</h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">Un trade gagnant sans stop-loss reste un mauvais trade. Ton score récompense la gestion du risque.</p>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {games.map((g, i) => (
                <Reveal key={g.title} delay={i * 0.05}>
                  <div className="flex h-full gap-4 rounded-xl border bg-card p-5">
                    <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-violet/15"><g.icon className="size-5 text-violet-soft" aria-hidden /></div>
                    <div>
                      <h3 className="font-semibold">{g.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{g.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Gamepad2 className="size-4" aria-hidden /> XP, badges, série de jours et classement hebdo entre amis (optionnel).</p>
          </div>
        </section>

        {/* DEMO */}
        <section id="demo" className="scroll-mt-20 py-16" aria-labelledby="demo-titre">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2">
            <Reveal>
              <h2 id="demo-titre" className="text-3xl font-bold md:text-4xl">Un compte démo sur le vrai marché.</h2>
              <p className="mt-3 text-muted-foreground">
                1 000 $ virtuels, des prix Solana en quasi temps réel, des frais et un slippage calculés selon la liquidité du pool. Tu notes la raison de chaque entrée, on t&apos;alerte si tu prends trop de risque.
              </p>
              <ul className="mt-5 space-y-2 text-sm">
                {["Ordres market, limit, stop-loss, take-profit", "PnL live, historique et journal de trade", "Alerte si position > 10 % du capital ou sans stop-loss", "Winrate, PnL, drawdown max"].map((t) => (
                  <li key={t} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gain" aria-hidden />{t}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="rounded-2xl border bg-card p-5 glow-violet">
                <div className="mb-3 rounded bg-violet-strong py-1 text-center text-[10px] font-bold tracking-[0.2em] text-white uppercase">Argent fictif</div>
                <div className="flex items-end justify-between">
                  <div><p className="text-xs text-muted-foreground">Solde démo</p><p className="font-display text-3xl font-bold">1 000,00 $</p></div>
                  <LineChart className="size-10 text-gain" aria-hidden />
                </div>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between rounded-lg bg-surface-2 p-3"><span>BONK · 8 % du capital</span><span className="text-gain">+3,20 %</span></div>
                  <div className="flex justify-between rounded-lg bg-surface-2 p-3"><span>WIF · stop-loss −5 %</span><span className="text-loss">−1,10 %</span></div>
                  <div className="rounded-lg border border-warn/40 bg-warn/10 p-3 text-warn">⚠️ Position sans stop-loss : définis ta sortie avant d&apos;entrer.</div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 border-t bg-surface/40 py-16" aria-labelledby="faq-titre">
          <div className="mx-auto max-w-3xl px-4">
            <h2 id="faq-titre" className="text-3xl font-bold md:text-4xl">FAQ</h2>
            <div className="mt-8 space-y-3">
              {faqs.map((f) => (
                <details key={f.q} className="group rounded-xl border bg-card p-5 open:border-violet/50">
                  <summary className="cursor-pointer list-none font-semibold marker:hidden">
                    <span className="flex items-center justify-between gap-4">{f.q}<span className="text-violet-soft transition group-open:rotate-45" aria-hidden>+</span></span>
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* RISQUES + CTA */}
        <section className="py-16" aria-labelledby="risques-titre">
          <div className="mx-auto max-w-3xl space-y-6 px-4 text-center">
            <h2 id="risques-titre" className="text-3xl font-bold">Avant tout : les risques.</h2>
            <RiskBanner className="text-left" />
            <p className="text-sm text-muted-foreground">
              Ne mets jamais en jeu plus que ce que tu peux te permettre de perdre entièrement. Rugproof ne te demandera jamais de connecter un wallet ni de partager une seed phrase.{" "}
              <Link href="/legal/risques" className="underline">Lire l&apos;avertissement complet</Link>.
            </p>
            <Button asChild size="lg"><Link href="/onboarding">Commencer gratuitement <ArrowRight /></Link></Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
