import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/dashboard-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Home, Mail, Phone, Calendar, MapPin } from 'lucide-react'
import type { Profile, Tenant } from '@/lib/types'
import { isTenant } from '@/lib/auth-helpers'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default async function MonLogementPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile || !isTenant((profile as Profile).role)) redirect('/dashboard')

  const { data: tenant } = await supabase
    .from('tenants')
    .select('*')
    .eq('profile_id', user.id)
    .single()

  if (!tenant) {
    return (
      <div className="space-y-6">
        <PageHeader title="Mon logement" description="Vos informations de location" />
        <Card className="border-warning/30">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Aucune fiche locataire n&apos;est liée à votre compte ({profile.email}).
              Contactez KBS Building pour qu&apos;un gestionnaire enregistre votre email, puis
              reconnectez-vous.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const t = tenant as Tenant
  const totalRent = Number(t.monthly_rent) + Number(t.charges || 0)

  return (
    <div className="space-y-6">
      <PageHeader title="Mon logement" description="Vos informations personnelles et de bail" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="h-5 w-5 text-primary" />
              Identité
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-lg font-semibold">
              {t.first_name} {t.last_name}
            </p>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="h-4 w-4" />
              {t.email}
            </div>
            {t.phone && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4" />
                {t.phone}
              </div>
            )}
            <Badge variant={t.status === 'active' ? 'default' : 'secondary'}>
              {t.status === 'active' ? 'Bail actif' : 'Inactif'}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Logement & loyer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>{t.unit_address || 'Adresse non renseignée'}</p>
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
              <p className="text-2xl font-bold text-primary">{totalRent.toLocaleString('fr-FR')} €</p>
              <p className="text-muted-foreground text-xs mt-1">
                Loyer {Number(t.monthly_rent).toLocaleString('fr-FR')} € + charges{' '}
                {Number(t.charges || 0).toLocaleString('fr-FR')} € — échéance le {t.payment_day} du mois
              </p>
            </div>
            {(t.lease_start_date || t.lease_end_date) && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {t.lease_start_date
                  ? format(new Date(t.lease_start_date), 'd MMM yyyy', { locale: fr })
                  : '—'}
                {' → '}
                {t.lease_end_date
                  ? format(new Date(t.lease_end_date), 'd MMM yyyy', { locale: fr })
                  : '—'}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
