'use client'

import { Trash2 } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'

interface DangerZoneCardProps {
  onDelete: () => void
}

export function DangerZoneCard({ onDelete }: DangerZoneCardProps) {
  return (
    <Card className="gap-0 rounded-[18px] border-rose-200 bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="px-5 py-4">
        <CardTitle className="text-lg font-semibold tracking-tight text-rose-500">
          Danger Zone
        </CardTitle>
      </CardHeader>

      <CardContent className="grid gap-4 px-5 pb-5 pt-0">
        <p className="text-sm leading-6 text-slate-500">
          Permanently delete this league and all associated data. This action is irreversible and
          will remove all participants, grades, scores, and history.
        </p>

        <Button
          variant="outline"
          onClick={onDelete}
          className="h-9 w-fit rounded-lg border-rose-300 px-4 text-sm font-semibold text-rose-500 hover:bg-rose-50"
        >
          <Trash2 className="h-4 w-4" />
          Delete League Permanently
        </Button>
      </CardContent>
    </Card>
  )
}
