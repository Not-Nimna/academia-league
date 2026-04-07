'use client'

import { Trash2 } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'

interface DangerZoneCardProps {
  onDelete: () => void
}

export function DangerZoneCard({ onDelete }: DangerZoneCardProps) {
  return (
    <Card className="gap-0 rounded-[24px] border-rose-200 bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="px-7 py-5">
        <CardTitle className="text-[2rem] font-bold tracking-[-0.03em] text-rose-500">
          Danger Zone
        </CardTitle>
      </CardHeader>

      <CardContent className="grid gap-5 px-7 pb-7 pt-0">
        <p className="text-xl leading-8 text-slate-500">
          Permanently delete this league and all associated data. This action is irreversible and
          will remove all participants, grades, scores, and history.
        </p>

        <Button
          variant="outline"
          onClick={onDelete}
          className="h-12 w-fit rounded-xl border-rose-300 px-6 text-lg font-semibold text-rose-500 hover:bg-rose-50"
        >
          <Trash2 className="h-5 w-5" />
          Delete League Permanently
        </Button>
      </CardContent>
    </Card>
  )
}
