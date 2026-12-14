"use client"

import { useEffect, useState } from "react"
import type { User } from "@supabase/supabase-js"
import { getSupabaseBrowser } from "@/lib/supabase/client"

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const sb = getSupabaseBrowser()
    if (!sb) { queueMicrotask(() => setReady(true)); return }
    sb.auth.getUser().then(({ data }) => { setUser(data.user); setReady(true) })
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null))
    return () => sub.subscription.unsubscribe()
  }, [])
  return { user, ready }
}
