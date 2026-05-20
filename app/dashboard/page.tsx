import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/dashboard-header'
import { StatCard, StatCardGroup } from '@/components/stat-card'
import { RevenueChart, PaymentStatusChart } from '@/components/dashboard-charts'
import { RecentActivity, UpcomingPayments } from '@/components/recent-activity'
import { Users, CreditCard, AlertTriangle, CheckCircle, Clock, Wallet } from 'lucide-react'

async function getDashboardData() {
  const supabase = await createClient()

  const { data: tenants } = await supabase.from('tenants').select('status, monthly_rent, charges')
  const totalTenants = tenants?.length || 0
  const activeTenants = tenants?.filter((t) => t.status === 'active').length || 0
  const expectedMonthlyRent =
    tenants
      ?.filter((t) => t.status === 'active')
      .reduce((sum, t) => sum + Number(t.monthly_rent) + Number(t.charges || 0), 0) || 0

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const { data: payments } = await supabase
    .from('payments')
    .select('amount_expected, amount_paid, status')
    .gte('due_date', startOfMonth.toISOString())

  const monthlyRevenue = payments?.reduce((sum, p) => sum + Number(p.amount_paid || 0), 0) || 0
  const expectedRevenue = payments?.reduce((sum, p) => sum + Number(p.amount_expected || 0), 0) || 0
  const collectionRate = expectedRevenue > 0 ? Math.round((monthlyRevenue / expectedRevenue) * 100) : 0
  const overduePayments = payments?.filter((p) => p.status === 'overdue').length || 0
  const pendingPayments = payments?.filter((p) => p.status === 'pending').length || 0
  const partialPayments = payments?.filter((p) => p.status === 'partial').length || 0

  return {
    totalTenants,
    activeTenants,
    expectedMonthlyRent,
    monthlyRevenue,
    collectionRate,
    overduePayments,
    pendingPayments,
    partialPayments,
  }
}

export default async function DashboardPage() {
  const data = await getDashboardData()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tableau de bord"
        description="Vue d'ensemble de vos loyers et locataires"
      />

      <StatCardGroup>
        <StatCard
          title="Locataires actifs"
          value={data.activeTenants}
          description={`${data.totalTenants} locataires au total`}
          icon={Users}
        />
        <StatCard
          title="Loyers attendus"
          value={`${data.expectedMonthlyRent.toLocaleString('fr-FR')} €`}
          description="Mensualité totale (loyer + charges)"
          icon={Wallet}
        />
        <StatCard
          title="Encaissé ce mois"
          value={`${data.monthlyRevenue.toLocaleString('fr-FR')} €`}
          description={`${data.collectionRate}% de taux de recouvrement`}
          icon={CreditCard}
        />
        <StatCard
          title="Paiements en retard"
          value={data.overduePayments}
          description="À relancer"
          icon={AlertTriangle}
          className={data.overduePayments > 0 ? 'border-destructive/20' : ''}
        />
      </StatCardGroup>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="En attente"
          value={data.pendingPayments}
          description="Paiements non reçus"
          icon={Clock}
        />
        <StatCard
          title="Paiements partiels"
          value={data.partialPayments}
          description="Solde restant dû"
          icon={CreditCard}
        />
        <StatCard
          title="Taux de recouvrement"
          value={`${data.collectionRate}%`}
          description="Ce mois-ci"
          icon={CheckCircle}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <RevenueChart />
        <PaymentStatusChart />
        <UpcomingPayments />
      </div>

      <RecentActivity />
    </div>
  )
}
