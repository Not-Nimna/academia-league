'use client'

import { Lock, Pause, Play } from 'lucide-react'

import { Card, CardContent } from '@/app/leagues/components/ui/card'
import type { DraftSettings } from '@/lib/features/leagues/types'

interface DraftStatusBannerProps {
  draftSettings: DraftSettings | null
}

export function DraftStatusBanner({ draftSettings }: DraftStatusBannerProps) {
  const status = draftSettings?.status ?? 'paused'

  const tone = {
    icon: 'bg-slate-100 text-slate-600',
    badge: 'bg-slate-100 text-slate-700',
    title: 'Draft Status: Closed',
  }

  if (status === 'in_progress') {
    tone.icon = 'bg-emerald-100 text-emerald-600'
    tone.badge = 'bg-emerald-100 text-emerald-700'
    tone.title = 'Draft Status: Open'
  } else if (status === 'paused' || status === 'completed' || status === 'scheduled') {
    tone.title = 'Draft Status: Closed'
  }

  const Icon =
    status === 'in_progress'
      ? Play
      : status === 'paused'
        ? Pause
        : status === 'completed' || status === 'scheduled'
          ? Lock
          : Lock

  return (
    <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardContent className="flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3.5">
          <div className={`flex h-10 w-10 items-center justify-center rounded-[12px] ${tone.icon}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              {tone.title}
            </h2>
            <p className="text-sm text-slate-500">Drafts are not open right now.</p>
          </div>
        </div>

        <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${tone.badge}`}>
          {status === 'in_progress' ? 'Open' : 'Closed'}
        </span>
      </CardContent>
    </Card>
  )
}
