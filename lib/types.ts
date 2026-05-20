// Types KBS Building — gestion des loyers

export type UserRole = 'admin' | 'manager' | 'tenant'
export type TenantStatus = 'active' | 'inactive'
export type PaymentStatus = 'paid' | 'partial' | 'pending' | 'overdue'
export type RequestStatus = 'open' | 'in_progress' | 'resolved' | 'closed'

export interface Profile {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  phone: string | null
  role: UserRole
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Tenant {
  id: string
  profile_id: string | null
  first_name: string
  last_name: string
  email: string
  phone: string | null
  unit_address: string | null
  monthly_rent: number
  charges: number
  payment_day: number
  lease_start_date: string | null
  lease_end_date: string | null
  status: TenantStatus
  notes: string | null
  created_at: string
  updated_at: string
  full_name?: string
}

export interface Payment {
  id: string
  tenant_id: string
  amount_expected: number
  amount_paid: number
  due_date: string
  paid_date: string | null
  payment_method: string | null
  status: PaymentStatus
  notes: string | null
  created_at: string
  updated_at: string
  tenant?: Tenant
}

export interface TenantRequest {
  id: string
  tenant_id: string
  subject: string
  message: string
  category: string
  status: RequestStatus
  staff_reply: string | null
  created_at: string
  updated_at: string
  tenant?: Tenant
}

export const REQUEST_CATEGORIES: Record<string, string> = {
  plumbing: 'Plomberie',
  electricity: 'Électricité',
  heating: 'Chauffage',
  doors_windows: 'Portes / Fenêtres',
  appliances: 'Électroménager',
  other: 'Autre',
}

export interface DashboardKPIs {
  totalTenants: number
  activeTenants: number
  monthlyRevenue: number
  expectedRevenue: number
  collectionRate: number
  overduePayments: number
  pendingPayments: number
  partialPayments: number
}

export interface RevenueData {
  month: string
  revenue: number
}

export interface PaymentDistribution {
  status: PaymentStatus
  count: number
  amount: number
}
