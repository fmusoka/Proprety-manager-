import type { Profile, UserRole } from '@/lib/types'

export const STAFF_ROLES: UserRole[] = ['admin', 'manager']

export function isStaff(role: UserRole | undefined): boolean {
  return role === 'admin' || role === 'manager'
}

export function isTenant(role: UserRole | undefined): boolean {
  return role === 'tenant'
}

/** Routes réservées aux gestionnaires */
export const STAFF_ONLY_PREFIXES = [
  '/dashboard/tenants',
  '/dashboard/payments',
  '/dashboard/demandes',
]

/** Routes réservées aux locataires */
export const TENANT_ONLY_PREFIXES = [
  '/dashboard/mon-logement',
  '/dashboard/mes-loyers',
  '/dashboard/mes-demandes',
]

export function getHomePath(role: UserRole | undefined): string {
  return isTenant(role) ? '/dashboard/mon-logement' : '/dashboard'
}

export function canAccessPath(pathname: string, profile: Profile | null): boolean {
  if (!profile) return false
  if (isStaff(profile.role)) {
    return !TENANT_ONLY_PREFIXES.some((p) => pathname.startsWith(p))
  }
  if (isTenant(profile.role)) {
    if (pathname === '/dashboard') return true
    return (
      TENANT_ONLY_PREFIXES.some((p) => pathname.startsWith(p)) ||
      pathname.startsWith('/dashboard/settings')
    )
  }
  return false
}
