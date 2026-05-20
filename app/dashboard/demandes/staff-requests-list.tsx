'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2 } from 'lucide-react'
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

export function StaffRequestsList({ requests }: { requests: TenantRequest[] }) {
  const router = useRouter()
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  async function updateRequest(
    id: string,
    status: string,
    staff_reply?: string
  ) {
    setUpdatingId(id)
    const supabase = createClient()
    const payload: { status: string; staff_reply?: string } = { status }
    if (staff_reply !== undefined) payload.staff_reply = staff_reply

    await supabase.from('tenant_requests').update(payload).eq('id', id)
    setUpdatingId(null)
    router.refresh()
  }

  if (requests.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground text-sm">
          Aucune demande pour le moment.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {requests.map((req) => (
        <RequestCard
          key={req.id}
          req={req}
          isUpdating={updatingId === req.id}
          onUpdate={updateRequest}
        />
      ))}
    </div>
  )
}

function RequestCard({
  req,
  isUpdating,
  onUpdate,
}: {
  req: TenantRequest
  isUpdating: boolean
  onUpdate: (id: string, status: string, staff_reply?: string) => void
}) {
  const [reply, setReply] = useState(req.staff_reply || '')
  const tenant = req.tenant

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base">{req.subject}</CardTitle>
            <CardDescription>
              {tenant
                ? `${tenant.first_name} ${tenant.last_name} — ${tenant.unit_address || tenant.email}`
                : 'Locataire'}
              {' · '}
              {REQUEST_CATEGORIES[req.category] || req.category}
              {' · '}
              {format(new Date(req.created_at), "d MMM yyyy HH:mm", { locale: fr })}
            </CardDescription>
          </div>
          <Badge>{statusLabels[req.status] || req.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <p className="whitespace-pre-wrap text-muted-foreground">{req.message}</p>

        <div className="flex flex-wrap gap-2 items-center">
          <Select
            value={req.status}
            onValueChange={(v) => onUpdate(req.id, v, reply || undefined)}
            disabled={isUpdating}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(statusLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {isUpdating && <Loader2 className="h-4 w-4 animate-spin" />}
        </div>

        <div className="space-y-2">
          <Textarea
            placeholder="Réponse au locataire..."
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={3}
          />
          <Button
            size="sm"
            variant="secondary"
            disabled={isUpdating}
            onClick={() => onUpdate(req.id, req.status, reply)}
          >
            Enregistrer la réponse
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
