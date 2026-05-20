import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/dashboard-header'
import { StaffRequestsList } from './staff-requests-list'
import type { Profile, TenantRequest } from '@/lib/types'
import { isStaff } from '@/lib/auth-helpers'

export default async function DemandesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile || !isStaff((profile as Profile).role)) redirect('/dashboard')

  const { data: requests, error } = await supabase
    .from('tenant_requests')
    .select('*, tenant:tenants(first_name, last_name, email, unit_address)')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('tenant_requests:', error.message)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Demandes locataires"
        description="Messages et besoins signalés dans les logements"
      />
      <StaffRequestsList requests={(requests || []) as TenantRequest[]} />
    </div>
  )
}
