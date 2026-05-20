import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/dashboard-header'
import { Card, CardContent } from '@/components/ui/card'
import { DataTable, StatusBadge, type Column } from '@/components/data-table'
import type { Payment, Profile } from '@/lib/types'
import { isTenant } from '@/lib/auth-helpers'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default async function MesLoyersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile || !isTenant((profile as Profile).role)) redirect('/dashboard')

  const { data: payments } = await supabase
    .from('payments')
    .select('*')
    .order('due_date', { ascending: false })

  const columns: Column<Payment>[] = [
    {
      key: 'due_date',
      header: 'Échéance',
      cell: (p) => format(new Date(p.due_date), 'd MMM yyyy', { locale: fr }),
    },
    {
      key: 'amount',
      header: 'Montant',
      cell: (p) => (
        <span>
          {Number(p.amount_paid).toLocaleString('fr-FR')} / {Number(p.amount_expected).toLocaleString('fr-FR')} €
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Statut',
      cell: (p) => <StatusBadge status={p.status} />,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Mes loyers" description="Historique de vos paiements de loyer" />
      {payments && payments.length > 0 ? (
        <DataTable data={payments as Payment[]} columns={columns} emptyMessage="Aucun paiement." />
      ) : (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground text-sm">
            Aucun paiement enregistré pour le moment.
          </CardContent>
        </Card>
      )}
    </div>
  )
}
