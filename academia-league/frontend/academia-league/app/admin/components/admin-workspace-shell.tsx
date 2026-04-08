'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, Shield, UserRound } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '@/app/leagues/components/ui/button'
import { cn } from '@/app/leagues/components/ui/cn'
import { Switch } from '@/app/leagues/components/ui/switch'
import { ACTIVITY_ROUTES } from '@/lib/features/activity/constants'
import { ADMIN_TABS } from '@/lib/features/admin/constants'
import { AdminWorkspaceProvider, useAdminWorkspace } from '@/lib/features/admin/hooks'
import type { League } from '@/lib/features/leagues/types'

import { CreateLeagueDialog } from '../create-new-league/components/create-league-dialog'

interface AdminWorkspaceShellProps {
  children: ReactNode
}

function formatLeagueStatus(status?: League['status']) {
  if (!status) return 'Loading'

  return status
    .split('_')
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ')
}

function AdminWorkspaceChrome({ children }: AdminWorkspaceShellProps) {
  const pathname = usePathname()
  const { createLeague, isLoading, selectedLeague } = useAdminWorkspace()
  const [showCreateLeagueDialog, setShowCreateLeagueDialog] = useState(false)

  return (
    <div className="min-h-screen bg-[#faf8f4] text-slate-900">
      <div className="mx-auto max-w-[1240px] px-4 pb-16 pt-5 sm:px-6 lg:px-8">
        <header className="grid items-center gap-4 border-b border-[#d6cfbf] pb-5 lg:grid-cols-[auto_1fr_auto_1fr_auto]">
          <Link
            href="/admin/league-config"
            className="flex items-center gap-3 text-slate-800 transition-opacity hover:opacity-90"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-[18px] bg-white shadow-[0_8px_20px_rgba(15,23,42,0.14)]">
              <Image
                src="/grad_cap.png"
                alt="Academia League"
                width={44}
                height={44}
                className="h-11 w-11 object-contain"
                priority
              />
            </span>
            <span className="text-3xl font-light tracking-[-0.04em] text-slate-700 sm:text-4xl">
              Academia League
            </span>
          </Link>

          <div className="hidden h-px bg-[#d6cfbf] lg:block" />
          <p className="text-center text-xl font-light tracking-[-0.03em] text-slate-500">
            Administrator
          </p>
          <div className="hidden h-px bg-[#d6cfbf] lg:block" />

          <div className="flex items-center justify-end gap-2">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="rounded-full text-slate-700 hover:bg-white/80"
            >
              <Link href={ACTIVITY_ROUTES.feed} aria-label="Notifications">
                <Bell className="h-7 w-7" />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="rounded-full bg-white text-slate-700 shadow-[0_6px_18px_rgba(15,23,42,0.12)] hover:bg-white"
            >
              <Link href="/profile" aria-label="Profile">
                <UserRound className="h-7 w-7" />
              </Link>
            </Button>
          </div>
        </header>

        <main className="pt-10">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[2.2rem] font-bold tracking-[-0.04em] text-slate-900">
                Manage League
              </h1>
              <span className="rounded-full border border-[#ddd5c6] bg-white px-4 py-1.5 text-lg font-semibold text-slate-800 shadow-sm">
                {selectedLeague?.name ?? (isLoading ? 'Loading league' : 'No league selected')}
              </span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">
                {formatLeagueStatus(selectedLeague?.status)}
              </span>
            </div>

            <div className="flex flex-col items-start gap-4 xl:items-end">
              <Button
                onClick={() => setShowCreateLeagueDialog(true)}
                className="h-11 rounded-xl bg-[#458bd1] px-6 text-lg font-medium text-white shadow-[0_6px_14px_rgba(69,139,209,0.28)] hover:bg-[#3c7fc1]"
              >
                Create New League
              </Button>

              <div className="flex items-center gap-3 text-base text-slate-500">
                <Shield className="h-4 w-4 text-[#5b97d3]" />
                <span>TA Admin Access</span>
                <Switch defaultChecked aria-label="Toggle TA admin access" />
              </div>
            </div>
          </div>

          <nav className="mt-8 rounded-[20px] border border-[#ddd5c6] bg-white p-1.5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap gap-1.5">
              {ADMIN_TABS.map((tab) => {
                const isActive = pathname === tab.href

                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={cn(
                      'rounded-[14px] px-5 py-3 text-base font-semibold text-slate-500 transition-colors hover:text-slate-900',
                      isActive && 'bg-[#458bd1] text-white shadow-[0_4px_10px_rgba(69,139,209,0.24)]',
                    )}
                  >
                    {tab.label}
                  </Link>
                )
              })}
            </div>
          </nav>

          <section className="mt-7">{children}</section>
        </main>
      </div>

      <CreateLeagueDialog
        open={showCreateLeagueDialog}
        onOpenChange={setShowCreateLeagueDialog}
        onSuccess={createLeague}
      />
    </div>
  )
}

export function AdminWorkspaceShell({ children }: AdminWorkspaceShellProps) {
  return (
    <AdminWorkspaceProvider>
      <AdminWorkspaceChrome>{children}</AdminWorkspaceChrome>
    </AdminWorkspaceProvider>
  )
}
