import type { Metadata } from "next"
import Link from "next/link"
import { Logo } from "@/components/brand/logo"
import { RiskBanner } from "@/components/layout/risk-banner"
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow"

export const metadata: Metadata = { title: "Questionnaire de départ" }

export default function OnboardingPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-4 py-6">
      <Link href="/" aria-label="Rugproof, accueil"><Logo /></Link>
      <RiskBanner compact />
      <OnboardingFlow />
    </div>
  )
}
