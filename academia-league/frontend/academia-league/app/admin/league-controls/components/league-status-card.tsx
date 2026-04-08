'use client'

import { Card, CardContent } from '@/app/leagues/components/ui/card'
import type { League } from '@/lib/features/leagues/types'

interface LeagueStatusCardProps {
  league: League
}

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getDaysRemaining(seasonEnd: string) {
  const date = new Date(seasonEnd)

  if (Number.isNaN(date.getTime())) {
    return 0
  }

  const diff = date.getTime() - Date.now()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

export function LeagueStatusCard({ league }: LeagueStatusCardProps) {
  return (
    <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardContent className="px-5 py-4">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Current League Status
        </h2>

        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-sm text-slate-500">
          <span className="inline-flex items-center gap-2.5 font-semibold text-slate-900">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Active
          </span>
          <span>Season started {formatDate(league.seasonStart)}</span>
          <span>&middot;</span>
          <span>{getDaysRemaining(league.seasonEnd)} days remaining</span>
        </div>
      </CardContent>
    </Card>
  )
}
