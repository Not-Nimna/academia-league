'use client'

import { Clock3, Lock, Pause, Play } from 'lucide-react'

import { Card, CardContent } from '@/app/leagues/components/ui/card'
import type { DraftSettings } from '@/lib/features/leagues/types'

interface DraftStatusBannerProps {
  draftSettings: DraftSettings | null
}

function formatScheduledFor(value?: string) {
  if (!value) return 'Schedule a draft to open league picks.'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function DraftStatusBanner({ draftSettings }: DraftStatusBannerProps) {
  const status = draftSettings?.status ?? 'scheduled'

  const tone = {
    icon: 'bg-amber-100 text-amber-600',
    badge: 'bg-amber-100 text-amber-700',
    title: 'Draft Status: Scheduled',
  }

  if (status === 'in_progress') {
    tone.icon = 'bg-emerald-100 text-emerald-600'
    tone.badge = 'bg-emerald-100 text-emerald-700'
    tone.title = 'Draft Status: In Progress'
  } else if (status === 'paused') {
    tone.icon = 'bg-sky-100 text-sky-600'
    tone.badge = 'bg-sky-100 text-sky-700'
    tone.title = 'Draft Status: Paused'
  } else if (status === 'completed') {
    tone.icon = 'bg-slate-100 text-slate-600'
    tone.badge = 'bg-slate-100 text-slate-700'
    tone.title = 'Draft Status: Locked'
  }

  const Icon =
    status === 'in_progress'
      ? Play
      : status === 'paused'
        ? Pause
        : status === 'completed'
          ? Lock
          : Clock3

  return (
    <Card className="gap-0 rounded-[24px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardContent className="flex flex-col gap-4 px-7 py-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-5">
          <div className={`flex h-14 w-14 items-center justify-center rounded-[18px] ${tone.icon}`}>
            <Icon className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-[2rem] font-bold tracking-[-0.03em] text-slate-900">
              {tone.title}
            </h2>
            <p className="text-xl text-slate-500">
              {status === 'completed'
                ? 'All league selections are locked and ready for scoring.'
                : `Scheduled for ${formatScheduledFor(draftSettings?.scheduledFor)}`}
            </p>
          </div>
        </div>

        <span className={`w-fit rounded-full px-4 py-1.5 text-lg font-semibold ${tone.badge}`}>
          {status === 'completed'
            ? 'Completed'
            : status === 'in_progress'
              ? 'Live'
              : status === 'paused'
                ? 'Paused'
                : 'Upcoming'}
        </span>
      </CardContent>
    </Card>
  )
}
