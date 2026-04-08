'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type ReactNode } from 'react'

import { Button } from '@/app/leagues/components/ui/button'
import { cn } from '@/app/leagues/components/ui/cn'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/leagues/components/ui/select'

import { Switch } from '@/app/leagues/components/ui/switch'
import { ACTIVITY_ROUTES } from '@/lib/features/activity/constants'

import { ADMIN_TABS } from '@/lib/features/admin/constants'
import { AdminWorkspaceProvider, useAdminWorkspace } from '@/lib/features/admin/hooks'
import { NotificationBellDropdown } from '@/components/notifications/notification-bell-dropdown'
import { readLeaguesSession } from '@/lib/features/leagues/api'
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
  const { createLeague, isLoading, leagues, selectedLeague, selectedLeagueId, selectLeague } =
    useAdminWorkspace()
  const [showCreateLeagueDialog, setShowCreateLeagueDialog] = useState(false)
  const [username] = useState<string | null>(() => readLeaguesSession()?.username ?? null)

  return (
    <div className="min-h-screen bg-[#faf8f4] text-slate-900">
      <header className="sticky top-0 z-40 w-full border-b border-[#ddd5c6] bg-[#faf8f4]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center justify-between gap-4 xl:min-w-[320px]">
            <Link
              href="/home"
              className="flex items-center gap-3 text-slate-800 transition-opacity hover:opacity-90"
            >

              <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-[0_8px_22px_rgba(15,23,42,0.12)]">
                <Image
                  src="/grad_cap.png"
                  alt="Academia League"
                  width={30}
                  height={30}
                  className="h-8 w-8 object-contain"
                  priority
                />
              </span>
              <span className="text-2xl font-light tracking-[-0.04em] text-slate-700 sm:text-3xl">
                Academia League
              </span>
            </Link>

            <div className="flex items-center gap-2 xl:hidden">
              <NotificationBellDropdown />
              {username ? (
                <span className="max-w-[9rem] truncate text-sm font-medium text-slate-600">
                  {username}
                </span>
              ) : null}
              <Link
                href="/profile"
                className="rounded-full bg-white p-2 text-slate-600 shadow-[0_6px_18px_rgba(15,23,42,0.1)] transition-colors hover:text-slate-900"
                aria-label="Profile"
              >
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>

              </Link>
            </div>
          </div>

          <div className="hidden min-w-0 flex-1 items-center gap-6 xl:flex xl:justify-center">
            <div className="hidden h-px flex-1 bg-[#d6cfbf] xl:block" />
            <span className="text-lg font-light tracking-[-0.02em] text-slate-500">
              Administrator
            </span>
            <div className="hidden h-px flex-1 bg-[#d6cfbf] xl:block" />
          </div>

          <div className="hidden items-center justify-end gap-3 xl:flex xl:min-w-[220px]">
            <NotificationBellDropdown />
            {username ? (
              <Link
                href="/profile"
                className="max-w-[10rem] truncate text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
              >
                {username}
              </Link>
            ) : null}
            <Link
              href="/profile"
              className="rounded-full bg-white p-2 text-slate-600 shadow-[0_6px_18px_rgba(15,23,42,0.1)] transition-colors hover:text-slate-900"
              aria-label="Profile"
            >
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] px-4 pb-16 sm:px-6 lg:px-8">
        <main className="pt-10">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[2.2rem] font-bold tracking-[-0.04em] text-slate-900">
                Manage League
              </h1>
              <Select
                value={selectedLeagueId}
                onValueChange={selectLeague}
                disabled={isLoading || leagues.length === 0}
              >
                <SelectTrigger className="h-auto min-w-[250px] rounded-full border-[#ddd5c6] bg-white px-6 py-3 text-lg font-semibold text-slate-800 shadow-sm">
                  <SelectValue placeholder={isLoading ? 'Loading league' : 'Select a league'} />
                </SelectTrigger>
                <SelectContent>
                  {leagues.map((league) => (
                    <SelectItem key={league.id} value={league.id}>
                      {league.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
