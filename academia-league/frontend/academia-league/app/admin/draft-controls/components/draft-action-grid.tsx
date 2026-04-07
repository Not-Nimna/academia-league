'use client'

import { Lock, Pause, Play, RotateCcw } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { cn } from '@/app/leagues/components/ui/cn'
import type { DraftSettings } from '@/lib/features/leagues/types'

interface DraftActionGridProps {
  status?: DraftSettings['status']
  busyAction: string | null
  onStart: () => void
  onPause: () => void
  onLock: () => void
  onReset: () => void
}

export function DraftActionGrid({
  status,
  busyAction,
  onStart,
  onPause,
  onLock,
  onReset,
}: DraftActionGridProps) {
  const cards = [
    {
      key: 'start',
      title: 'Start Draft',
      description: 'Begin the draft process',
      icon: Play,
      tone: 'bg-emerald-100 text-emerald-600',
      disabled: status === 'in_progress',
      onClick: onStart,
    },
    {
      key: 'pause',
      title: 'Pause Draft',
      description: 'Temporarily halt drafting',
      icon: Pause,
      tone: 'bg-sky-100 text-sky-600',
      disabled: status !== 'in_progress',
      onClick: onPause,
    },
    {
      key: 'lock',
      title: 'Lock Draft',
      description: 'Finalize all selections',
      icon: Lock,
      tone: 'bg-orange-100 text-orange-500',
      disabled: !status || status === 'scheduled',
      onClick: onLock,
    },
    {
      key: 'reset',
      title: 'Reset Draft',
      description: 'Clear all draft data',
      icon: RotateCcw,
      tone: 'bg-rose-100 text-rose-500',
      disabled: !status || status === 'scheduled',
      onClick: onReset,
    },
  ] as const

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon
        const isBusy = busyAction === card.key

        return (
          <Button
            key={card.key}
            type="button"
            variant="ghost"
            onClick={card.onClick}
            disabled={card.disabled || isBusy}
            className="h-auto rounded-[24px] p-0 hover:bg-transparent"
          >
            <Card
              className={cn(
                'w-full gap-0 rounded-[24px] border-[#e4ddd2] bg-white py-0 text-center shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition',
                (card.disabled || isBusy) && 'opacity-45',
              )}
            >
              <CardContent className="flex flex-col items-center gap-4 px-6 py-7">
                <span className={`flex h-14 w-14 items-center justify-center rounded-[18px] ${card.tone}`}>
                  <Icon className="h-7 w-7" />
                </span>
                <div>
                  <p className="text-2xl font-semibold tracking-[-0.03em] text-slate-900">
                    {isBusy ? 'Working...' : card.title}
                  </p>
                  <p className="text-lg text-slate-400">{card.description}</p>
                </div>
              </CardContent>
            </Card>
          </Button>
        )
      })}
    </div>
  )
}
