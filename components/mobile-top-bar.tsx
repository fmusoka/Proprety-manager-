'use client'

import { Building2 } from 'lucide-react'
import type { Profile } from '@/lib/types'
import { isTenant } from '@/lib/auth-helpers'

export function MobileTopBar({ profile }: { profile: Profile | null }) {
  return (
    <header
      className="lg:hidden sticky top-0 z-30 flex min-h-14 items-center justify-center border-b border-border bg-background/95 backdrop-blur-md px-4 pt-[env(safe-area-inset-top)]"
    >
      <div className="flex items-center gap-2 py-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
          <Building2 className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-bold leading-none">KBS Building</p>
          <p className="text-[10px] text-muted-foreground">
            {isTenant(profile?.role) ? 'Espace locataire' : 'Gestion des loyers'}
          </p>
        </div>
      </div>
    </header>
  )
}
