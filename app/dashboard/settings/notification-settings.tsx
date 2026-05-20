'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

const notifications = [
  {
    id: 'payment_received',
    title: 'Payment Received',
    description: 'Get notified when a tenant makes a payment',
  },
  {
    id: 'payment_overdue',
    title: 'Payment Overdue',
    description: 'Get notified when a payment becomes overdue',
  },
  {
    id: 'contract_expiring',
    title: 'Contract Expiring',
    description: 'Get notified 30 days before a contract expires',
  },
  {
    id: 'new_tenant',
    title: 'New Tenant Registration',
    description: 'Get notified when a new tenant registers',
  },
  {
    id: 'maintenance_request',
    title: 'Maintenance Requests',
    description: 'Get notified about maintenance requests',
  },
]

export function NotificationSettings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Configure how you receive notifications</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {notifications.map((notification) => (
            <div key={notification.id} className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor={notification.id} className="text-base">
                  {notification.title}
                </Label>
                <p className="text-sm text-muted-foreground">
                  {notification.description}
                </p>
              </div>
              <Switch id={notification.id} defaultChecked />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
