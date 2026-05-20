'use client'

import { DataTable, StatusBadge, type Column } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal } from 'lucide-react'
import type { Payment } from '@/lib/types'
import { format, isPast, isToday } from 'date-fns'
import { fr } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface PaymentsListProps {
  payments: Payment[]
}

const paymentMethodLabels: Record<string, string> = {
  virement: 'Virement',
  especes: 'Espèces',
  cheque: 'Chèque',
  carte: 'Carte',
  prelevement: 'Prélèvement',
  bank_transfer: 'Virement',
  cash: 'Espèces',
  check: 'Chèque',
  card: 'Carte',
  direct_debit: 'Prélèvement',
}

export function PaymentsList({ payments }: PaymentsListProps) {
  const columns: Column<Payment>[] = [
    {
      key: 'tenant',
      header: 'Locataire',
      cell: (payment) => {
        if (!payment.tenant) return '—'
        const initials = `${payment.tenant.first_name[0]}${payment.tenant.last_name[0]}`.toUpperCase()
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary/10 text-primary">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">
                {payment.tenant.first_name} {payment.tenant.last_name}
              </p>
              <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                {payment.tenant.unit_address || '—'}
              </p>
            </div>
          </div>
        )
      },
    },
    {
      key: 'due_date',
      header: 'Échéance',
      cell: (payment) => {
        const dueDate = new Date(payment.due_date)
        const isOverdue = isPast(dueDate) && payment.status !== 'paid'
        const isDueToday = isToday(dueDate)

        return (
          <div
            className={cn(
              isOverdue && 'text-destructive',
              isDueToday && 'text-warning font-medium'
            )}
          >
            {format(dueDate, 'd MMM yyyy', { locale: fr })}
            {isOverdue && <span className="text-xs ml-1">(retard)</span>}
            {isDueToday && <span className="text-xs ml-1">(aujourd&apos;hui)</span>}
          </div>
        )
      },
    },
    {
      key: 'amount',
      header: 'Montant',
      cell: (payment) => {
        const expected = Number(payment.amount_expected)
        const paid = Number(payment.amount_paid)
        const percentage = expected > 0 ? (paid / expected) * 100 : 0

        return (
          <div className="space-y-1 min-w-[120px]">
            <div className="flex justify-between text-sm">
              <span>{paid.toLocaleString('fr-FR')} €</span>
              <span className="text-muted-foreground">/ {expected.toLocaleString('fr-FR')} €</span>
            </div>
            <Progress value={percentage} className="h-1.5" />
          </div>
        )
      },
    },
    {
      key: 'payment_method',
      header: 'Mode',
      cell: (payment) =>
        payment.payment_method
          ? paymentMethodLabels[payment.payment_method] || payment.payment_method
          : '—',
    },
    {
      key: 'status',
      header: 'Statut',
      cell: (payment) => <StatusBadge status={payment.status} />,
    },
  ]

  const actions = () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-4 w-4" />
          <span className="sr-only">Menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>Modifier (bientôt)</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <DataTable
      data={payments}
      columns={columns}
      searchPlaceholder="Rechercher..."
      actions={actions}
      emptyMessage="Aucun paiement enregistré."
    />
  )
}
