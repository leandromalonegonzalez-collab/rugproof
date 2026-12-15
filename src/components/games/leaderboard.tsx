"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getSupabaseBrowser } from "@/lib/supabase/client"
import { useUser } from "@/components/auth/use-user"
import { cn } from "@/lib/utils"

interface Row { display_name: string; weekly_xp: number; is_me: boolean }

/** Optional weekly leaderboard among friends (needs an account; opt-in, shows only pseudo + weekly XP). */
export function Leaderboard() {
  const { user, ready } = useUser()
  const sb = getSupabaseBrowser()
  const [rows, setRows] = useState<Row[]>([])
  const [shared, setShared] = useState(false)
  const [code, setCode] = useState("")
  const [friend, setFriend] = useState("")
  const [msg, setMsg] = useState("")
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!sb || !user) return
    let cancelled = false
    ;(async () => {
      const [{ data: st }, { data: lb }] = await Promise.all([
        sb.from("user_state").select("share_leaderboard, friend_code").eq("user_id", user.id).maybeSingle(),
        sb.rpc("weekly_leaderboard"),
      ])
      if (cancelled) return
      setShared(!!st?.share_leaderboard)
      setCode(st?.friend_code ?? "")
      setRows((lb as Row[] | null) ?? [])
    })()
    return () => { cancelled = true }
  }, [sb, user, tick])

  const box = "space-y-3 rounded-2xl border border-border bg-surface p-5"
  const title = <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Users className="size-5 text-violet-soft" /> Classement de la semaine entre amis</h2>

  if (!sb) return <section className={box}>{title}<p className="text-sm text-muted-foreground">Le classement entre amis arrivera avec les comptes en ligne. Pour l&apos;instant, ta progression reste sur cet appareil.</p></section>
  if (!ready) return <section className={box}>{title}</section>
  if (!user) return <section className={box}>{title}<p className="text-sm text-muted-foreground">Optionnel : crée un compte pour te comparer à tes amis (pseudo et XP de la semaine uniquement).</p><Button asChild size="sm"><Link href="/auth/connexion">Se connecter</Link></Button></section>

  const toggle = async () => {
    const { error } = await sb.from("user_state").update({ share_leaderboard: !shared }).eq("user_id", user.id)
    if (error) return setMsg("Impossible de modifier le réglage.")
    setShared(!shared); setTick((t) => t + 1)
  }
  const add = async () => {
    const { error } = await sb.rpc("add_friend", { code: friend.trim() })
    setMsg(error ? "Code inconnu." : "Ami ajouté.")
    if (!error) { setFriend(""); setTick((t) => t + 1) }
  }

  return (
    <section className={box}>
      {title}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={shared} onChange={toggle} /> Apparaître dans le classement de mes amis</label>
      {code && <p className="text-sm">Ton code ami : <code className="rounded bg-surface-2 px-2 py-0.5">{code}</code></p>}
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); add() }}>
        <Input aria-label="Code ami" placeholder="Code ami" value={friend} onChange={(e) => setFriend(e.target.value)} />
        <Button type="submit" size="sm" disabled={!friend.trim()}>Ajouter</Button>
      </form>
      {msg && <p className="text-xs text-muted-foreground" role="status">{msg}</p>}
      <ol className="space-y-1">
        {rows.map((r, k) => (
          <li key={k} className={cn("flex justify-between rounded-lg px-3 py-2 text-sm", r.is_me ? "bg-violet/15" : "bg-surface-2")}>
            <span>{k + 1}. {r.display_name}{r.is_me && " (toi)"}</span><span className="font-semibold">{r.weekly_xp} XP</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
