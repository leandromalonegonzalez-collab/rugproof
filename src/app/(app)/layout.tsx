import { AppHeader } from "@/components/layout/app-header"
import { BottomNav, SideNav } from "@/components/layout/app-nav"
import { AuthSync } from "@/components/auth/auth-sync"
import { SiteFooter } from "@/components/layout/site-footer"
import { supabaseEnabled } from "@/lib/supabase/env"

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      {/* Only ship the Supabase client (~260 KB) when accounts are configured. */}
      {supabaseEnabled && <AuthSync />}
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-8 px-4 pt-6 pb-24 md:pb-10">
        <SideNav />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
      <SiteFooter />
      <BottomNav />
    </>
  )
}
