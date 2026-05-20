import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/dashboard-header'
import { PaymentsList } from './payments-list'
import { PaymentsOverview } from './payments-overview'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import type { Payment } from '@/lib/types'

async function getPayments() {
  const supabase = await createClient()

  const { data: payments, error } = await supabase
    .from('payments')
    .select(`*, tenant:tenants(*)`)
    .order('due_date', { ascending: false })

  if (error) {
    console.error('Error fetching payments:', error)
    return []
  }

  return payments as Payment[]
}

export default async function PaymentsPage() {
  const payments = await getPayments()

  const totalExpected = payments.reduce((sum, p) => sum + Number(p.amount_expected), 0)
  const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount_paid), 0)
  const overdueCount = payments.filter((p) => p.status === 'overdue').length
  const pendingCount = payments.filter((p) => p.status === 'pending').length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loyers"
        description="Suivez les paiements de loyer de vos locataires"
        actions={
          <Button asChild>
            <Link href="/dashboard/payments/new">
              <Plus className="h-4 w-4 mr-2" />
              Enregistrer un loyer
            </Link>
          </Button>
        }
      />

      <PaymentsOverview
        totalExpected={totalExpected}
        totalPaid={totalPaid}
        overdueCount={overdueCount}
        pendingCount={pendingCount}
      />

      <PaymentsList payments={payments} />
    </div>
  )
}
