import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AppSidebar } from '@/components/app-sidebar'
import { MobileBottomNav } from '@/components/mobile-bottom-nav'
import { MobileTopBar } from '@/components/mobile-top-bar'
import { DashboardAccessGuard } from '@/components/dashboard-access-guard'
import { DashboardHeader } from '@/components/dashboard-header'
import type { Profile } from '@/lib/types'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  const profileData = profile as Profile | null

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <MobileTopBar profile={profileData} />

      <div className="flex flex-1 min-h-0">
        <AppSidebar profile={profileData} />

        <div className="flex flex-1 flex-col min-w-0 lg:pl-64">
          <div className="hidden lg:block">
            <DashboardHeader title="KBS Building" />
          </div>

          <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 pb-24 lg:p-6 lg:pb-6">
            <DashboardAccessGuard profile={profileData}>{children}</DashboardAccessGuard>
          </main>
        </div>
      </div>

      <MobileBottomNav profile={profileData} />
    </div>
  )
}
