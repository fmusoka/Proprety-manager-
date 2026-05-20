import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/dashboard-header'
import { TenantRequestsList } from './tenant-requests-list'
import { NewRequestForm } from './new-request-form'
import type { Profile, TenantRequest } from '@/lib/types'
import { isTenant } from '@/lib/auth-helpers'

export default async function MesDemandesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile || !isTenant((profile as Profile).role)) redirect('/dashboard')

  const { data: tenant } = await supabase
    .from('tenants')
    .select('id')
    .eq('profile_id', user.id)
    .single()

  const { data: requests } = tenant
    ? await supabase
        .from('tenant_requests')
        .select('*')
        .eq('tenant_id', tenant.id)
        .order('created_at', { ascending: false })
    : { data: [] }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mes demandes"
        description="Signalez un problème ou un besoin dans votre logement"
      />

      {tenant ? (
        <>
          <NewRequestForm tenantId={tenant.id} />
          <TenantRequestsList requests={(requests || []) as TenantRequest[]} />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          Votre compte n&apos;est pas encore lié à une fiche locataire. Contactez la gestion.
        </p>
      )}
    </div>
  )
}
