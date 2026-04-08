'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Shield } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '@/app/leagues/components/ui/button'
import { cn } from '@/app/leagues/components/ui/cn'
import { Switch } from '@/app/leagues/components/ui/switch'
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
      <div className="mx-auto max-w-6xl px-4 py-5 lg:px-6">
        <main>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                Manage League
              </h1>
              <span className="rounded-full border border-[#ddd5c6] bg-white px-3 py-1 text-xs font-medium text-slate-800 shadow-sm">
                {selectedLeague?.name ?? (isLoading ? 'Loading league' : 'No league selected')}
              </span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                {formatLeagueStatus(selectedLeague?.status)}
              </span>
            </div>

            <div className="flex flex-col items-start gap-2.5 lg:items-end">
              <Button
                size="sm"
                onClick={() => setShowCreateLeagueDialog(true)}
                className="rounded-lg bg-[#458bd1] px-4 text-sm font-medium text-white shadow-[0_6px_14px_rgba(69,139,209,0.22)] hover:bg-[#3c7fc1]"
              >
                Create New League
              </Button>

              <div className="flex items-center gap-2.5 text-xs text-slate-500">
                <Shield className="h-4 w-4 text-[#5b97d3]" />
                <span>TA Admin Access</span>
                <Switch defaultChecked aria-label="Toggle TA admin access" />
              </div>
            </div>
          </div>

          <nav className="mt-5 rounded-xl border border-[#ddd5c6] bg-white p-1 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap gap-1">
              {ADMIN_TABS.map((tab) => {
                const isActive = pathname === tab.href

                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={cn(
                      'rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900',
                      isActive && 'bg-[#458bd1] text-white shadow-[0_4px_10px_rgba(69,139,209,0.24)]',
                    )}
                  >
                    {tab.label}
                  </Link>
                )
              })}
            </div>
          </nav>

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
