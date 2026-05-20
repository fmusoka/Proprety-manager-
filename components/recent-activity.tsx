import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { CreditCard, Users, AlertTriangle } from 'lucide-react'

const activities = [
  {
    id: 1,
    type: 'payment',
    title: 'Loyer reçu',
    description: 'Jean Martin a payé 1 175 € pour avril',
    time: 'Il y a 2 h',
    icon: CreditCard,
    status: 'success',
  },
  {
    id: 2,
    type: 'alert',
    title: 'Paiement en retard',
    description: 'Sophie Bernard — 15 jours de retard (1 550 €)',
    time: 'Hier',
    icon: AlertTriangle,
    status: 'warning',
  },
  {
    id: 3,
    type: 'tenant',
    title: 'Nouveau locataire',
    description: 'Claire Moreau ajoutée au registre',
    time: 'Il y a 2 jours',
    icon: Users,
    status: 'default',
  },
  {
    id: 4,
    type: 'payment',
    title: 'Paiement partiel',
    description: 'Jean Martin — 600 € sur 1 175 € attendus',
    time: 'Il y a 3 jours',
    icon: CreditCard,
    status: 'warning',
  },
]

const statusColors = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  info: 'bg-info/10 text-info',
  default: 'bg-muted text-muted-foreground',
}

export function RecentActivity() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activité récente</CardTitle>
        <CardDescription>Dernières actions sur les loyers</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-4">
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg shrink-0',
                  statusColors[activity.status as keyof typeof statusColors]
                )}
              >
                <activity.icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{activity.title}</p>
                <p className="text-sm text-muted-foreground truncate">{activity.description}</p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

const upcomingPayments = [
  { tenant: 'Marie Dupont', address: 'Apt A101, Paris', amount: 900, dueDate: '5 avr', daysUntil: 3 },
  { tenant: 'Claire Moreau', address: 'Apt B101, Paris', amount: 1300, dueDate: '5 avr', daysUntil: 3 },
  { tenant: 'Sophie Bernard', address: 'Apt A202, Paris', amount: 1550, dueDate: '10 avr', daysUntil: 8 },
]

export function UpcomingPayments() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Échéances à venir</CardTitle>
        <CardDescription>Loyers dus dans les 30 prochains jours</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {upcomingPayments.map((payment, i) => (
            <div key={i} className="flex items-center gap-4">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                  {payment.tenant.split(' ').map((n) => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{payment.tenant}</p>
                <p className="text-xs text-muted-foreground truncate">{payment.address}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{payment.amount.toLocaleString('fr-FR')} €</p>
                <Badge
                  variant={payment.daysUntil <= 5 ? 'destructive' : 'secondary'}
                  className="text-xs"
                >
                  {payment.dueDate}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
