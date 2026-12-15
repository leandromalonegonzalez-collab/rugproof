"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getSupabaseBrowser } from "@/lib/supabase/client"

export function LoginForm() {
  const router = useRouter()
  const sb = getSupabaseBrowser()
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  if (!sb) {
    return (
      <div className="space-y-4 rounded-xl border bg-card p-5 text-sm">
        <p>Les comptes ne sont pas encore activés sur ce déploiement. Tu peux tout utiliser en <strong>mode invité</strong> : ta progression est enregistrée sur cet appareil.</p>
        <Button className="w-full" onClick={() => router.push("/dashboard")}>Continuer en invité</Button>
      </div>
    )
  }

  const redirectTo = `${window.location.origin}/auth/callback?next=/dashboard`

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setMsg(null)
    const res = mode === "login"
      ? await sb!.auth.signInWithPassword({ email, password })
      : await sb!.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } })
    setBusy(false)
    if (res.error) return setMsg({ kind: "err", text: res.error.message })
    if (mode === "signup" && !res.data.session) return setMsg({ kind: "ok", text: "Compte créé : vérifie ta boîte mail pour confirmer ton adresse." })
    router.push("/dashboard")
  }

  async function magicLink() {
    if (!email) return setMsg({ kind: "err", text: "Entre ton email d'abord." })
    setBusy(true)
    const { error } = await sb!.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } })
    setBusy(false)
    setMsg(error ? { kind: "err", text: error.message } : { kind: "ok", text: "Lien de connexion envoyé par email." })
  }

  async function google() {
    await sb!.auth.signInWithOAuth({ provider: "google", options: { redirectTo } })
  }

  return (
    <div className="space-y-5">
      <Button variant="outline" className="w-full" onClick={google} type="button">
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"/></svg>
        Continuer avec Google
      </Button>
      <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />ou par email<span className="h-px flex-1 bg-border" /></div>
      <form onSubmit={submit} className="space-y-3">
        <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="space-y-1.5"><Label htmlFor="password">Mot de passe</Label><Input id="password" type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {msg && <p role="status" className={msg.kind === "err" ? "text-sm text-loss" : "text-sm text-gain"}>{msg.text}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{mode === "login" ? "Se connecter" : "Créer mon compte"}</Button>
      </form>
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <button type="button" className="text-violet-soft hover:underline" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
          {mode === "login" ? "Pas de compte ? Inscris-toi" : "Déjà inscrit·e ? Connecte-toi"}
        </button>
        <button type="button" className="text-muted-foreground hover:underline" onClick={magicLink}>Recevoir un lien magique</button>
      </div>
      <p className="text-xs text-muted-foreground">Rugproof ne te demandera jamais de connecter un wallet, ni ta seed phrase, ni ta clé privée.</p>
    </div>
  )
}
