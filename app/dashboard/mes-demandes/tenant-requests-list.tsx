'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { TenantRequest } from '@/lib/types'
import { REQUEST_CATEGORIES } from '@/lib/types'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

const statusLabels: Record<string, string> = {
  open: 'Ouverte',
  in_progress: 'En cours',
  resolved: 'Résolue',
  closed: 'Fermée',
}

const statusVariant: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  open: 'default',
  in_progress: 'secondary',
  resolved: 'outline',
  closed: 'outline',
}

export function TenantRequestsList({ requests }: { requests: TenantRequest[] }) {
  if (requests.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground text-sm">
          Vous n&apos;avez pas encore envoyé de demande.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Historique</h2>
      {requests.map((req) => (
        <Card key={req.id}>
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <CardTitle className="text-base">{req.subject}</CardTitle>
                <CardDescription>
                  {REQUEST_CATEGORIES[req.category] || req.category} —{' '}
                  {format(new Date(req.created_at), "d MMM yyyy 'à' HH:mm", { locale: fr })}
                </CardDescription>
              </div>
              <Badge variant={statusVariant[req.status] || 'secondary'}>
                {statusLabels[req.status] || req.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground whitespace-pre-wrap">{req.message}</p>
            {req.staff_reply && (
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                <p className="text-xs font-medium text-primary mb-1">Réponse de la gestion</p>
                <p className="whitespace-pre-wrap">{req.staff_reply}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
