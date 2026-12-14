import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { SUPABASE_KEY, SUPABASE_URL, supabaseEnabled } from "./env"

/** Refreshes the Supabase auth session cookie on each request (no route is gated: guest mode is allowed). */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  if (!supabaseEnabled) return response

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v as string))
      },
    },
  })
  // Do not run code between createServerClient and getClaims().
  await supabase.auth.getClaims()
  return response
}
