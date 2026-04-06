'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { Bell, Plus, Shield } from 'lucide-react'

import { Badge } from './badge'
import { Button } from './button'
import { CreateLeagueDialog } from './create-league-dialog'
import { LeagueBrand } from './league-brand'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select'
import { Switch } from './switch'

import { LEAGUE_ADMIN_TABS } from '@/lib/features/leagues/constants'
import { mockLeagues } from '@/lib/features/leagues/data/mock'

const tabLabels: Record<(typeof LEAGUE_ADMIN_TABS)[number], string> = {
  config: 'League Config',
  participants: 'Participants',
  draft: 'Draft Controls',
  verification: 'Grade Verification',
  scoring: 'Scoring Rules',
  activity: 'Activity Log',
  controls: 'League Controls',
}

interface LeagueAdminHeaderProps {
  leagueName?: string
  leagueStatus?: 'active' | 'upcoming' | 'completed'
}

export function LeagueAdminHeader({
  leagueName = 'Software Warriors',
  leagueStatus = 'active',
}: LeagueAdminHeaderProps) {
  const router = useRouter()
  const params = useParams<{ leagueId?: string }>()
  const searchParams = useSearchParams()
  const [showCreateLeague, setShowCreateLeague] = useState(false)
  const currentTab = (searchParams.get('tab') as (typeof LEAGUE_ADMIN_TABS)[number]) || 'config'

  const activeLeagues = useMemo(
    () => mockLeagues.filter((league) => league.status === 'active'),
    [],
  )
  const selectedLeagueId = params.leagueId || activeLeagues[0]?.id || 'league-1'
  const currentLeague =
    activeLeagues.find((league) => league.id === selectedLeagueId) || activeLeagues[0]

  return (
    <>
      <section className="mb-6 overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/85 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.35)] backdrop-blur">
        <div className="border-b border-slate-200/70 px-5 py-5 lg:px-8">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
            <div className="space-y-4">
              <LeagueBrand showTagline={false} />

              <div>
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <Badge className="gap-1 bg-slate-900 text-white hover:bg-slate-900">
                    <Shield className="h-3.5 w-3.5" />
                    Standalone admin
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-50"
                  >
                    {leagueStatus.charAt(0).toUpperCase() + leagueStatus.slice(1)}
                  </Badge>
                </div>
                <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
                  {currentLeague?.name || leagueName}
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-500">
                  Manage participants, scoring, and league operations from a feature-local
                  control surface.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
              <Button onClick={() => setShowCreateLeague(true)}>
                <Plus className="h-4 w-4" />
                Create New League
              </Button>

              <Button variant="outline" asChild>
                <Link href={`/leagues/${selectedLeagueId}?tab=activity`}>
                  <Bell className="h-4 w-4" />
                  Notifications
                </Link>
              </Button>

              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2">
                <Shield className="h-4 w-4 text-slate-500" />
                <span className="text-sm text-slate-600">TA admin access</span>
                <Switch defaultChecked />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 px-5 py-5 lg:px-8">
          <div className="grid gap-4 xl:grid-cols-[280px_1fr] xl:items-center">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase">
                Active league
              </p>
              <Select
                value={selectedLeagueId}
                onValueChange={(value) => router.push(`/leagues/${value}?tab=${currentTab}`)}
              >
                <SelectTrigger className="w-full bg-white">
                  <SelectValue placeholder="Select a league" />
                </SelectTrigger>
                <SelectContent>
                  {activeLeagues.map((league) => (
                    <SelectItem key={league.id} value={league.id}>
                      {league.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <nav className="flex flex-wrap gap-2">
              {LEAGUE_ADMIN_TABS.map((tab) => {
                const active = currentTab === tab

                return (
                  <Link
                    key={tab}
                    href={`/leagues/${selectedLeagueId}?tab=${tab}`}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {tabLabels[tab]}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      </section>

      <CreateLeagueDialog
        open={showCreateLeague}
        onOpenChange={setShowCreateLeague}
        onSuccess={() => undefined}
      />
    </>
  )
}

