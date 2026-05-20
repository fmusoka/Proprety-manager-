'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Inbox,
  Settings,
  Home,
  MessageSquare,
} from 'lucide-react'
import type { Profile } from '@/lib/types'
import { isTenant } from '@/lib/auth-helpers'

interface NavItem {
  name: string
  shortName: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

const staffNav: NavItem[] = [
  { name: 'Accueil', shortName: 'Accueil', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Locataires', shortName: 'Locataires', href: '/dashboard/tenants', icon: Users },
  { name: 'Loyers', shortName: 'Loyers', href: '/dashboard/payments', icon: CreditCard },
  { name: 'Demandes', shortName: 'Demandes', href: '/dashboard/demandes', icon: Inbox },
  { name: 'Compte', shortName: 'Compte', href: '/dashboard/settings', icon: Settings },
]

const tenantNav: NavItem[] = [
  { name: 'Logement', shortName: 'Logement', href: '/dashboard/mon-logement', icon: Home },
  { name: 'Loyers', shortName: 'Loyers', href: '/dashboard/mes-loyers', icon: CreditCard },
  { name: 'Demandes', shortName: 'Demandes', href: '/dashboard/mes-demandes', icon: MessageSquare },
  { name: 'Compte', shortName: 'Compte', href: '/dashboard/settings', icon: Settings },
]

export function MobileBottomNav({ profile }: { profile: Profile | null }) {
  const pathname = usePathname()
  const items = profile && isTenant(profile.role) ? tenantNav : staffNav

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md supports-[backdrop-filter]:bg-card/90"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      aria-label="Navigation principale"
    >
      <div className="flex items-stretch justify-around max-w-lg mx-auto">
        {items.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href))

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-1 flex-col items-center justify-center gap-0.5 py-2 px-1 min-h-[56px] touch-manipulation transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <item.icon className={cn('h-6 w-6', isActive && 'stroke-[2.5px]')} />
              <span className={cn('text-[10px] font-medium leading-tight', isActive && 'font-semibold')}>
                {item.shortName}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
