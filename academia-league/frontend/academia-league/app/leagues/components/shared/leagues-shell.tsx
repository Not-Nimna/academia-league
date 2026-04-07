'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, LogOut, Shield, User } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/app/leagues/components/ui/avatar'
import { Badge } from '@/app/leagues/components/ui/badge'
import { Button } from '@/app/leagues/components/ui/button'
import { LeagueBrand } from './league-brand'
import { LeaguesSessionProvider, useLeaguesSession } from './leagues-session'

import { mockNotifications } from '@/lib/features/leagues/data/mock'
import type { User as LeagueUser } from '@/lib/features/leagues/types'

import styles from './league-shell.module.css'

interface LeaguesShellProps {
  children: React.ReactNode
  initialUser?: LeagueUser | null
}

const memberNav = [
  { label: 'Browse leagues', href: '/leagues', match: '/leagues' },
  { label: 'Dashboard', href: '/dashboard', match: '/dashboard' },
  { label: 'Team', href: '/team', match: '/team' },
  { label: 'Activity', href: '/activity', match: '/activity' },
]

const adminNav = [
  { label: 'Browse leagues', href: '/leagues', match: '/leagues' },
  { label: 'League admin', href: '/leagues/league-1', match: '/leagues/' },
]

function LeaguesShellFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { isAuthenticated, isAdmin, isLoading, loginAsDemo, logout, user } =
    useLeaguesSession()

  useEffect(() => {
    if (!isLoading && !isAuthenticated && pathname.startsWith('/leagues/')) {
      loginAsDemo('admin')
    }
  }, [isAuthenticated, isLoading, loginAsDemo, pathname])

  if (isLoading) {
    return (
      <div className={styles.theme}>
        <div className="flex min-h-screen items-center justify-center">
          <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white/90 px-5 py-3 shadow-sm">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
            <span className="text-sm font-medium text-slate-600">Loading leagues workspace...</span>
          </div>
        </div>
      </div>
    )
  }

  const navItems = isAdmin ? adminNav : memberNav
  const unreadCount = mockNotifications.filter((item) => !item.isRead).length
  const initials = user?.displayName
    .split(' ')
    .map((segment) => segment[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className={styles.theme}>
      <div className={styles.shell}>
        <header className="sticky top-0 z-40 border-b border-white/70 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto flex min-h-20 max-w-7xl flex-col gap-4 px-4 py-4 lg:px-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <LeagueBrand />

              <div className="flex flex-wrap items-center gap-3">
                {!isAuthenticated ? (
                  <>
                    <Button variant="outline" size="sm" onClick={() => loginAsDemo('participant')}>
                      Enter as participant
                    </Button>
                    <Button size="sm" onClick={() => loginAsDemo('admin')}>
                      Enter as admin
                    </Button>
                  </>
                ) : null}

                <Button variant="outline" size="sm" asChild>
                  <Link href="/activity" className="gap-2">
                    <Bell className="h-4 w-4" />
                    Notifications
                    {unreadCount > 0 ? (
                      <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100">
                        {unreadCount}
                      </Badge>
                    ) : null}
                  </Link>
                </Button>

                {isAdmin ? (
                  <Badge className="gap-1 bg-slate-900 text-white hover:bg-slate-900">
                    <Shield className="h-3.5 w-3.5" />
                    Admin mode
                  </Badge>
                ) : null}

                <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50/90 px-2 py-1.5">
                  <Avatar className="h-9 w-9 border border-white shadow-sm">
                    <AvatarImage src={user?.avatarUrl} />
                    <AvatarFallback className="bg-sky-100 text-sky-700">
                      {initials || <User className="h-4 w-4" />}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden pr-1 sm:block">
                    <p className="text-sm font-medium text-slate-900">
                      {user?.displayName || 'Demo visitor'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {user ? (isAdmin ? 'League administrator' : `@${user.username}`) : 'Portable standalone mode'}
                    </p>
                  </div>
                  {isAuthenticated ? (
                    <Button variant="ghost" size="sm" onClick={logout}>
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>

            <nav className="flex flex-wrap gap-2">
              {navItems.map((item) => {
                const active =
                  item.href === '/leagues'
                    ? pathname === '/leagues'
                    : pathname.startsWith(item.match)

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      active
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  )
}

export function LeaguesShell({ children, initialUser }: LeaguesShellProps) {
  return (
    <LeaguesSessionProvider initialUser={initialUser}>
      <LeaguesShellFrame>{children}</LeaguesShellFrame>
    </LeaguesSessionProvider>
  )
}
