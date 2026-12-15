import type { Metadata } from "next"
import Link from "next/link"
import { Logo } from "@/components/brand/logo"
import { LoginForm } from "@/components/auth/login-form"

export const metadata: Metadata = { title: "Connexion" }

export default function LoginPage() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-4 py-10">
      <Link href="/" aria-label="Rugproof, accueil"><Logo /></Link>
      <div>
        <h1 className="text-2xl font-bold">Connexion</h1>
        <p className="text-sm text-muted-foreground">Synchronise ta progression et ton compte démo entre tes appareils. Optionnel : tu peux aussi rester en invité.</p>
      </div>
      <LoginForm />
    </div>
  )
}
