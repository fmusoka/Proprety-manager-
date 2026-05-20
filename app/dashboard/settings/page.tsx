import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/dashboard-header'
import { ProfileSettings } from './profile-settings'
import { SecuritySettings } from './security-settings'
import { NotificationSettings } from './notification-settings'
import type { Profile } from '@/lib/types'

async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return { user, profile: profile as Profile | null }
}

export default async function SettingsPage() {
  const { user, profile } = await getProfile()

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Settings"
        description="Manage your account settings and preferences"
      />

      <div className="grid gap-6">
        <ProfileSettings profile={profile} email={user.email || ''} />
        <SecuritySettings />
        <NotificationSettings />
      </div>
    </div>
  )
}
