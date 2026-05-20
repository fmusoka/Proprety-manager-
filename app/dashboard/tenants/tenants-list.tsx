'use client'

import { DataTable, StatusBadge, type Column } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Mail, Phone, CreditCard } from 'lucide-react'
import type { Tenant } from '@/lib/types'
import Link from 'next/link'

interface TenantsListProps {
  tenants: Tenant[]
}

export function TenantsList({ tenants }: TenantsListProps) {
  const columns: Column<Tenant>[] = [
    {
      key: 'name',
      header: 'Locataire',
      cell: (tenant) => {
        const initials = `${tenant.first_name[0]}${tenant.last_name[0]}`.toUpperCase()
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary/10 text-primary">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">
                {tenant.first_name} {tenant.last_name}
              </p>
              <p className="text-sm text-muted-foreground">{tenant.email}</p>
            </div>
          </div>
        )
      },
    },
    {
      key: 'unit_address',
      header: 'Logement',
      cell: (tenant) => tenant.unit_address || '—',
    },
    {
      key: 'monthly_rent',
      header: 'Loyer mensuel',
      cell: (tenant) => {
        const total = Number(tenant.monthly_rent) + Number(tenant.charges || 0)
        return (
          <div>
            <p className="font-medium">{total.toLocaleString('fr-FR')} €</p>
            <p className="text-xs text-muted-foreground">
              dont {Number(tenant.charges || 0).toLocaleString('fr-FR')} € de charges
            </p>
          </div>
        )
      },
    },
    {
      key: 'payment_day',
      header: 'Échéance',
      cell: (tenant) => `Le ${tenant.payment_day} du mois`,
    },
    {
      key: 'status',
      header: 'Statut',
      cell: (tenant) => (
        <StatusBadge
          status={tenant.status === 'active' ? 'active' : 'inactive'}
        />
      ),
    },
    {
      key: 'phone',
      header: 'Contact',
      cell: (tenant) => (
        <div className="flex flex-col gap-1">
          {tenant.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-3 w-3 text-muted-foreground" />
              {tenant.phone}
            </div>
          )}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="h-3 w-3" />
            {tenant.email}
          </div>
        </div>
      ),
    },
  ]

  const actions = (tenant: Tenant) => (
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
        <DropdownMenuItem asChild>
          <Link href={`/dashboard/payments/new?tenant=${tenant.id}`}>
            <CreditCard className="h-4 w-4 mr-2" />
            Enregistrer un loyer
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <DataTable
      data={tenants}
      columns={columns}
      searchKey="email"
      searchPlaceholder="Rechercher un locataire..."
      actions={actions}
      emptyMessage="Aucun locataire. Ajoutez votre premier locataire pour commencer."
    />
  )
}
