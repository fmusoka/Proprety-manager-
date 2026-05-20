'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { PageHeader } from '@/components/dashboard-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2 } from 'lucide-react'
import type { Tenant } from '@/lib/types'

function NewPaymentForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedTenantId = searchParams.get('tenant')

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null)

  useEffect(() => {
    async function loadTenants() {
      const supabase = createClient()
      const { data } = await supabase
        .from('tenants')
        .select('*')
        .eq('status', 'active')
        .order('last_name')

      if (data) {
        setTenants(data as Tenant[])
        if (preselectedTenantId) {
          const tenant = data.find((t) => t.id === preselectedTenantId)
          if (tenant) setSelectedTenant(tenant as Tenant)
        }
      }
    }
    loadTenants()
  }, [preselectedTenantId])

  function handleTenantChange(tenantId: string) {
    const tenant = tenants.find((t) => t.id === tenantId)
    setSelectedTenant(tenant || null)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selectedTenant) return

    setIsLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const amountExpected = parseFloat(formData.get('amount_expected') as string)
    const amountPaid = parseFloat(formData.get('amount_paid') as string) || 0

    let status: 'pending' | 'partial' | 'paid' = 'pending'
    if (amountPaid >= amountExpected) {
      status = 'paid'
    } else if (amountPaid > 0) {
      status = 'partial'
    }

    const data = {
      tenant_id: selectedTenant.id,
      amount_expected: amountExpected,
      amount_paid: amountPaid,
      due_date: formData.get('due_date') as string,
      paid_date: (formData.get('paid_date') as string) || null,
      payment_method: (formData.get('payment_method') as string) || null,
      status,
      notes: (formData.get('notes') as string) || null,
    }

    const supabase = createClient()
    const { error } = await supabase.from('payments').insert(data)

    if (error) {
      setError(error.message)
      setIsLoading(false)
      return
    }

    router.push('/dashboard/payments')
    router.refresh()
  }

  const totalRent = selectedTenant
    ? Number(selectedTenant.monthly_rent) + Number(selectedTenant.charges || 0)
    : 0

  return (
    <div className="space-y-6">
      <PageHeader title="Enregistrer un loyer" description="Saisir un nouveau paiement de loyer" />

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Détails du loyer</CardTitle>
              <CardDescription>Sélectionnez le locataire et l&apos;échéance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label>Locataire</Label>
                <Select
                  required
                  value={selectedTenant?.id || ''}
                  onValueChange={handleTenantChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir un locataire" />
                  </SelectTrigger>
                  <SelectContent>
                    {tenants.map((tenant) => (
                      <SelectItem key={tenant.id} value={tenant.id}>
                        {tenant.first_name} {tenant.last_name}
                        {tenant.unit_address ? ` — ${tenant.unit_address}` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedTenant && (
                <div className="p-4 rounded-lg bg-secondary/50 space-y-2">
                  <p className="text-sm font-medium">Informations locataire</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Loyer :</span>{' '}
                      {Number(selectedTenant.monthly_rent).toLocaleString('fr-FR')} €
                    </div>
                    <div>
                      <span className="text-muted-foreground">Charges :</span>{' '}
                      {Number(selectedTenant.charges || 0).toLocaleString('fr-FR')} €
                    </div>
                    <div className="col-span-2">
                      <span className="text-muted-foreground">Logement :</span>{' '}
                      {selectedTenant.unit_address || '—'}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="due_date">Date d&apos;échéance</Label>
                <Input id="due_date" name="due_date" type="date" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount_expected">Montant attendu (€)</Label>
                <Input
                  id="amount_expected"
                  name="amount_expected"
                  type="number"
                  step="0.01"
                  placeholder={totalRent.toString()}
                  defaultValue={totalRent || ''}
                  required
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Paiement reçu</CardTitle>
              <CardDescription>Montant perçu (si applicable)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount_paid">Montant payé (€)</Label>
                <Input
                  id="amount_paid"
                  name="amount_paid"
                  type="number"
                  step="0.01"
                  placeholder="0"
                  defaultValue="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paid_date">Date de paiement</Label>
                <Input id="paid_date" name="paid_date" type="date" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_method">Mode de paiement</Label>
                <Select name="payment_method">
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="virement">Virement</SelectItem>
                    <SelectItem value="especes">Espèces</SelectItem>
                    <SelectItem value="cheque">Chèque</SelectItem>
                    <SelectItem value="carte">Carte</SelectItem>
                    <SelectItem value="prelevement">Prélèvement</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" name="notes" placeholder="Notes..." rows={3} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-4 mt-6">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading}>
            Annuler
          </Button>
          <Button type="submit" disabled={isLoading || !selectedTenant}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enregistrement...
              </>
            ) : (
              'Enregistrer le loyer'
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default function NewPaymentPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
      <NewPaymentForm />
    </Suspense>
  )
}
