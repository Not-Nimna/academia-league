'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useCallback, useState, type ReactNode } from 'react'

import { Button } from '@/app/leagues/components/ui/button'
import { cn } from '@/app/leagues/components/ui/cn'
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
  const { createLeague, hasUnsavedChanges, isLoading, selectedLeague } = useAdminWorkspace()
  const [showCreateLeagueDialog, setShowCreateLeagueDialog] = useState(false)

  const confirmWorkspaceLeave = useCallback(() => {
    if (!hasUnsavedChanges) {
      return true
    }

    return window.confirm(
      'You have unsaved league configuration changes. Leave this page and lose them?',
    )
  }, [hasUnsavedChanges])

  return (
    <div className="min-h-screen bg-[#faf8f4] text-slate-900">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <main>
          <div className="rounded-[28px] border border-[#ddd5c6] bg-white/88 p-5 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                    Manage League
                  </h1>
                  <span className="rounded-full border border-[#ddd5c6] bg-white px-3 py-1 text-xs font-medium text-slate-800 shadow-sm">
                    {selectedLeague?.name ?? (isLoading ? 'Loading league' : 'No league selected')}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                    {formatLeagueStatus(selectedLeague?.status)}
                  </span>
                </div>

                <p className="text-sm text-slate-500">
                  Open a league workspace, manage participants, and keep league operations in sync.
                </p>
              </div>

              <div className="flex items-center">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-11 rounded-[16px] border-[#ddd5c6] bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <Link
                      href="/leagues"
                      onClick={(event) => {
                        if (confirmWorkspaceLeave()) {
                          return
                        }

                        event.preventDefault()
                      }}
                    >
                      View All Leagues
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setShowCreateLeagueDialog(true)}
                    className="h-11 rounded-[16px] bg-[#458bd1] px-5 text-sm font-medium text-white shadow-[0_16px_30px_-18px_rgba(69,139,209,0.9)] hover:bg-[#3b7fbe]"
                  >
                    Create New League
                  </Button>
                </div>
              </div>
            </div>

            <nav className="mt-5 rounded-[20px] border border-[#ddd5c6] bg-[#faf8f4] p-1.5">
              <div className="flex flex-wrap gap-1.5">
                {ADMIN_TABS.map((tab) => {
                  const isActive = pathname === tab.href

                  return (
                    <Link
                      key={tab.href}
                      href={tab.href}
                      onClick={(event) => {
                        if (pathname === tab.href) {
                          return
                        }

                        if (confirmWorkspaceLeave()) {
                          return
                        }

                        event.preventDefault()
                      }}
                      className={cn(
                        'rounded-[14px] px-3.5 py-2 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900',
                        isActive && 'bg-white text-slate-900 shadow-sm',
                      )}
                    >
                      {tab.label}
                    </Link>
                  )
                })}
              </div>
            </nav>
          </div>

          <section className="mt-5">{children}</section>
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
