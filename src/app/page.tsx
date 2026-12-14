import { Logo } from "@/components/brand/logo"
import { RiskBanner } from "@/components/layout/risk-banner"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <main className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center gap-6 p-8">
      <Logo className="text-4xl" />
      <p className="text-muted-foreground">Apprends le memecoin sans te faire rug.</p>
      <Button>Commencer gratuitement</Button>
      <RiskBanner />
    </main>
  )
}
