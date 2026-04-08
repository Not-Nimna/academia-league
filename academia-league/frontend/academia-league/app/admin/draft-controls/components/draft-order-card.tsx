'use client'

import { Shuffle } from 'lucide-react'

import { Avatar, AvatarFallback } from '@/app/leagues/components/ui/avatar'
import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import type { DraftOrderEntry } from '@/lib/features/leagues/types'

interface DraftOrderCardProps {
  draftOrder: DraftOrderEntry[]
  isRandomizing: boolean
  onRandomize: () => void
}

export function DraftOrderCard({
  draftOrder,
  isRandomizing,
  onRandomize,
}: DraftOrderCardProps) {
  return (
    <Card className="gap-0 rounded-[20px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-xl font-semibold tracking-tight text-slate-900">
            Draft Order
          </CardTitle>
          <Button
            variant="link"
            onClick={onRandomize}
            disabled={isRandomizing}
            className="h-auto p-0 text-sm font-semibold text-[#458bd1]"
          >
            <Shuffle className="h-4 w-4" />
            {isRandomizing ? 'Randomizing...' : 'Randomize'}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="grid gap-2.5 px-5 py-4">
        {draftOrder.length === 0 ? (
          <p className="text-sm text-slate-500">Draft order will appear once a session is configured.</p>
        ) : (
          draftOrder.map((entry) => (
            <div
              key={entry.order}
              className="flex items-center gap-3 rounded-[14px] bg-[#f7f3ea] px-4 py-3"
            >
              <span className="w-5 text-sm font-semibold text-[#458bd1]">{entry.order}</span>
              <Avatar className="h-9 w-9 border border-[#ecf0f5] bg-[#f3f7fd]">
                <AvatarFallback className="bg-[#f3f7fd] text-sm font-semibold text-[#458bd1]">
                  {entry.avatarInitials}
                </AvatarFallback>
              </Avatar>
              <span className="text-base font-medium text-slate-900">
                {entry.playerName}
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
