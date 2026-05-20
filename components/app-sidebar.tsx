'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Building2,
  LayoutDashboard,
  Users,
  CreditCard,
  Settings,
  LogOut,
  ChevronDown,
  Home,
  MessageSquare,
  Inbox,
} from 'lucide-react'
import type { Profile } from '@/lib/types'
import { isTenant } from '@/lib/auth-helpers'
import { signOut } from '@/app/auth/actions'
import { Button } from '@/components/ui/button'

interface AppSidebarProps {
  profile: Profile | null
}

const staffNavigation = [
  { name: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Locataires', href: '/dashboard/tenants', icon: Users },
  { name: 'Loyers', href: '/dashboard/payments', icon: CreditCard },
  { name: 'Demandes', href: '/dashboard/demandes', icon: Inbox },
  { name: 'Paramètres', href: '/dashboard/settings', icon: Settings },
]

const tenantNavigation = [
  { name: 'Mon logement', href: '/dashboard/mon-logement', icon: Home },
  { name: 'Mes loyers', href: '/dashboard/mes-loyers', icon: CreditCard },
  { name: 'Mes demandes', href: '/dashboard/mes-demandes', icon: MessageSquare },
  { name: 'Paramètres', href: '/dashboard/settings', icon: Settings },
]

export function AppSidebar({ profile }: AppSidebarProps) {
  const pathname = usePathname()

  const navigation = profile && isTenant(profile.role) ? tenantNavigation : staffNavigation

  const initials = profile
    ? `${profile.first_name?.[0] || ''}${profile.last_name?.[0] || ''}`.toUpperCase() ||
      profile.email[0].toUpperCase()
    : 'U'

  const roleLabel = {
    admin: 'Administrateur',
    manager: 'Gestionnaire',
    tenant: 'Locataire',
  }[profile?.role || 'manager']

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
          <Building2 className="h-5 w-5 text-primary" />
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-sidebar-foreground">KBS Building</span>
          <span className="text-xs text-muted-foreground">
            {isTenant(profile?.role) ? 'Espace locataire' : 'Gestion des loyers'}
          </span>
        </div>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href))

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                )}
              >
                <item.icon className={cn('h-5 w-5', isActive && 'text-primary')} />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      <div className="border-t border-sidebar-border p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 h-auto py-3 px-3 hover:bg-sidebar-accent"
            >
              <Avatar className="h-9 w-9">
                <AvatarImage src={profile?.avatar_url || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary text-sm">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start text-left flex-1 min-w-0">
                <span className="text-sm font-medium truncate w-full">
                  {profile?.first_name && profile?.last_name
                    ? `${profile.first_name} ${profile.last_name}`
                    : profile?.email}
                </span>
                <span className="text-xs text-muted-foreground">{roleLabel}</span>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings">
                <Settings className="mr-2 h-4 w-4" />
                Paramètres
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => signOut()}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Déconnexion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  )

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-64 flex-col bg-sidebar border-r border-sidebar-border">
      <SidebarContent />
    </aside>
  )
}
