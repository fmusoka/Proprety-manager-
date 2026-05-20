'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import type { Profile } from '@/lib/types'
import { canAccessPath, getHomePath } from '@/lib/auth-helpers'

export function DashboardAccessGuard({
  profile,
  children,
}: {
  profile: Profile | null
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (!profile) return
    if (pathname === '/dashboard') {
      router.replace(getHomePath(profile.role))
      return
    }
    if (!canAccessPath(pathname, profile)) {
      router.replace(getHomePath(profile.role))
    }
  }, [pathname, profile, router])

  return <>{children}</>
}
