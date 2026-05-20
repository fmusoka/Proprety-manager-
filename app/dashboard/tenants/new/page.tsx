'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { PageHeader } from '@/components/dashboard-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Loader2 } from 'lucide-react'

export default function NewTenantPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const data = {
      first_name: formData.get('first_name') as string,
      last_name: formData.get('last_name') as string,
      email: formData.get('email') as string,
      phone: (formData.get('phone') as string) || null,
      unit_address: (formData.get('unit_address') as string) || null,
      monthly_rent: parseFloat(formData.get('monthly_rent') as string) || 0,
      charges: parseFloat(formData.get('charges') as string) || 0,
      payment_day: parseInt(formData.get('payment_day') as string) || 1,
      lease_start_date: (formData.get('lease_start_date') as string) || null,
      lease_end_date: (formData.get('lease_end_date') as string) || null,
      notes: (formData.get('notes') as string) || null,
      status: 'active' as const,
    }

    const supabase = createClient()
    const { error } = await supabase.from('tenants').insert(data)

    if (error) {
      setError(error.message)
      setIsLoading(false)
      return
    }

    router.push('/dashboard/tenants')
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Nouveau locataire" description="Ajouter un locataire et ses informations de loyer" />

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Informations personnelles</CardTitle>
              <CardDescription>Coordonnées du locataire</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">Prénom</Label>
                  <Input id="first_name" name="first_name" placeholder="Marie" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Nom</Label>
                  <Input id="last_name" name="last_name" placeholder="Dupont" required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="marie@email.com" required />
                <p className="text-xs text-muted-foreground">
                  Le locataire pourra créer un compte avec cette même adresse pour accéder à son espace.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input id="phone" name="phone" type="tel" placeholder="+33 6 12 34 56 78" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informations de loyer</CardTitle>
              <CardDescription>Logement et conditions de paiement</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="unit_address">Adresse du logement</Label>
                <Input
                  id="unit_address"
                  name="unit_address"
                  placeholder="Apt 3A - 15 rue de la Paix, Paris"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="monthly_rent">Loyer mensuel (€)</Label>
                  <Input
                    id="monthly_rent"
                    name="monthly_rent"
                    type="number"
                    step="0.01"
                    placeholder="850"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="charges">Charges (€)</Label>
                  <Input id="charges" name="charges" type="number" step="0.01" placeholder="50" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_day">Jour de paiement (1-28)</Label>
                <Input
                  id="payment_day"
                  name="payment_day"
                  type="number"
                  min={1}
                  max={28}
                  defaultValue={5}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="lease_start_date">Début du bail</Label>
                  <Input id="lease_start_date" name="lease_start_date" type="date" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lease_end_date">Fin du bail</Label>
                  <Input id="lease_end_date" name="lease_end_date" type="date" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" name="notes" placeholder="Notes sur le locataire..." rows={3} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-4 mt-6">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading}>
            Annuler
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Création...
              </>
            ) : (
              'Créer le locataire'
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
