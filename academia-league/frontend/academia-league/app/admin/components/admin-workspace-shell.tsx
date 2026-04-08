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
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
        <main>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Manage League
              </h1>
              <span className="rounded-full border border-[#ddd5c6] bg-white px-3.5 py-1 text-sm font-medium text-slate-800 shadow-sm">
                {selectedLeague?.name ?? (isLoading ? 'Loading league' : 'No league selected')}
              </span>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                {formatLeagueStatus(selectedLeague?.status)}
              </span>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end">
              <Button
                onClick={() => setShowCreateLeagueDialog(true)}
                className="h-10 rounded-lg bg-[#458bd1] px-5 text-sm font-medium text-white shadow-[0_6px_14px_rgba(69,139,209,0.28)] hover:bg-[#3c7fc1]"
              >
                Create New League
              </Button>

              <div className="flex items-center gap-3 text-sm text-slate-500">
                <Shield className="h-4 w-4 text-[#5b97d3]" />
                <span>TA Admin Access</span>
                <Switch defaultChecked aria-label="Toggle TA admin access" />
              </div>
            </div>
          </div>

          <nav className="mt-6 rounded-2xl border border-[#ddd5c6] bg-white p-1.5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap gap-1.5">
              {ADMIN_TABS.map((tab) => {
                const isActive = pathname === tab.href

                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={cn(
                      'rounded-xl px-4 py-2.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900',
                      isActive && 'bg-[#458bd1] text-white shadow-[0_4px_10px_rgba(69,139,209,0.24)]',
                    )}
                  >
                    {tab.label}
                  </Link>
                )
              })}
            </div>
          </nav>

          <section className="mt-6">{children}</section>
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
