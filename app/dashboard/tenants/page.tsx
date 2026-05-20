import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/dashboard-header'
import { TenantsList } from './tenants-list'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import type { Tenant } from '@/lib/types'

async function getTenants() {
  const supabase = await createClient()

  const { data: tenants, error } = await supabase
    .from('tenants')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching tenants:', error)
    return []
  }

  return tenants as Tenant[]
}

export default async function TenantsPage() {
  const tenants = await getTenants()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Locataires"
        description="Gérez vos locataires et leurs informations de loyer"
        actions={
          <Button asChild>
            <Link href="/dashboard/tenants/new">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un locataire
            </Link>
          </Button>
        }
      />

      <TenantsList tenants={tenants} />
    </div>
  )
}
