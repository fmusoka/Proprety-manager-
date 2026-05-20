import { StatCard, StatCardGroup } from '@/components/stat-card'
import { CreditCard, TrendingUp, AlertTriangle, Clock } from 'lucide-react'

interface PaymentsOverviewProps {
  totalExpected: number
  totalPaid: number
  overdueCount: number
  pendingCount: number
}

export function PaymentsOverview({
  totalExpected,
  totalPaid,
  overdueCount,
  pendingCount,
}: PaymentsOverviewProps) {
  const collectionRate = totalExpected > 0 ? Math.round((totalPaid / totalExpected) * 100) : 0
  const outstanding = totalExpected - totalPaid

  return (
    <StatCardGroup>
      <StatCard
        title="Total encaissé"
        value={`${totalPaid.toLocaleString('fr-FR')} €`}
        description={`${collectionRate}% de taux de recouvrement`}
        icon={CreditCard}
      />
      <StatCard
        title="Reste à percevoir"
        value={`${outstanding.toLocaleString('fr-FR')} €`}
        description="Montant en attente"
        icon={TrendingUp}
      />
      <StatCard
        title="En retard"
        value={overdueCount}
        description="Paiements à relancer"
        icon={AlertTriangle}
        className={overdueCount > 0 ? 'border-destructive/20' : ''}
      />
      <StatCard
        title="En attente"
        value={pendingCount}
        description="Non encore payés"
        icon={Clock}
      />
    </StatCardGroup>
  )
}
