"use client"

import { useState } from "react"
import Link from "next/link"
import { Download, LogIn, LogOut, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useProgress } from "@/lib/store"
import { usePortfolio } from "@/lib/trading-store"
import { useHydrated } from "@/hooks/use-hydrated"
import { useUser } from "@/components/auth/use-user"
import { supabaseEnabled } from "@/lib/supabase/env"
import { getSupabaseBrowser } from "@/lib/supabase/client"

/** Strips zustand action functions so only plain data ends up in the export. */
function dataOnly<T extends object>(s: T) {
  return Object.fromEntries(Object.entries(s).filter(([, v]) => typeof v !== "function"))
}

export function ProfilePage() {
  const hydrated = useHydrated()
  const progress = useProgress()
  const portfolio = usePortfolio()
  const { user } = useUser()
  const [name, setName] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-surface" aria-busy="true" />

  const value = name ?? progress.displayName

  function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      note: "Données Rugproof. Le compte démo est 100 % fictif.",
      account: user ? { id: user.id, email: user.email } : null,
      progress: dataOnly(progress),
      portfolio: dataOnly(portfolio),
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `rugproof-donnees-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function eraseAll() {
    progress.resetProgress()
    portfolio.reset()
    usePortfolio.setState({ resets: 0 })
    try {
      localStorage.removeItem("rugproof-progress")
      localStorage.removeItem("rugproof-portfolio")
    } catch { /* storage unavailable */ }
    setName(null)
  }

  async function signOut() {
    await getSupabaseBrowser()?.auth.signOut()
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold">Profil et données</h1>

      <section className="space-y-3 rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">Ton pseudo</h2>
        <form
          className="flex flex-col gap-2 sm:flex-row sm:items-end"
          onSubmit={(e) => { e.preventDefault(); progress.setDisplayName(value.trim().slice(0, 24)); setSaved(true) }}
        >
          <div className="flex-1 space-y-1">
            <Label htmlFor="pseudo">Pseudo (affiché sur le tableau de bord et le classement)</Label>
            <Input id="pseudo" value={value} maxLength={24} onChange={(e) => { setName(e.target.value); setSaved(false) }} placeholder="Ex. : prudent_trader" />
          </div>
          <Button type="submit">Enregistrer</Button>
        </form>
        {saved && <p className="text-sm text-gain" role="status">Pseudo enregistré.</p>}
        <p className="text-xs text-muted-foreground">N&apos;utilise pas ton vrai nom si tu ne veux pas être reconnu.</p>
      </section>

      <section className="space-y-3 rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">Compte</h2>
        {user ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">Connecté : <strong>{user.email}</strong></p>
            <Button variant="outline" onClick={signOut}><LogOut /> Se déconnecter</Button>
          </div>
        ) : (
          <div className="space-y-2 text-sm">
            <p>Mode invité : ta progression et ton compte démo sont stockés <strong>uniquement dans ce navigateur</strong>. Si tu vides ton navigateur, tu perds tout.</p>
            {supabaseEnabled
              ? <Button asChild variant="outline"><Link href="/auth/connexion"><LogIn /> Créer un compte / se connecter</Link></Button>
              : <p className="text-muted-foreground">Les comptes en ligne ne sont pas encore activés sur cette version.</p>}
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">Tes données (RGPD)</h2>
        <p className="text-sm text-muted-foreground">
          Tu peux récupérer toutes tes données dans un fichier, ou les effacer. Détails dans la{" "}
          <Link className="underline" href="/legal/confidentialite">politique de confidentialité</Link>.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportData} data-testid="export-data"><Download /> Exporter mes données (JSON)</Button>
          <Dialog>
            <DialogTrigger asChild><Button variant="destructive" data-testid="erase-data"><Trash2 /> Effacer mes données</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Tout effacer ?</DialogTitle>
                <DialogDescription>
                  Progression, XP, badges, examens, compte démo et journal seront supprimés de ce navigateur. C&apos;est irréversible.
                  {user && " Pour supprimer aussi ton compte en ligne, écris-nous à l'adresse indiquée dans les mentions légales."}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild><Button variant="ghost">Annuler</Button></DialogClose>
                <DialogClose asChild><Button variant="destructive" onClick={eraseAll} data-testid="confirm-erase">Tout effacer</Button></DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </section>
    </div>
  )
}
