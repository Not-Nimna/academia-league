'use client'

import { CalendarDays, PencilLine, Save } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import { Input } from '@/app/leagues/components/ui/input'
import { Label } from '@/app/leagues/components/ui/label'
interface SeasonBudgetCardProps {
  seasonStart: string
  seasonEnd: string
  teamBudgetCap: number
  disabled?: boolean
  hasSaved?: boolean
  onSeasonStartChange: (value: string) => void
  onSeasonEndChange: (value: string) => void
  onTeamBudgetCapChange: (value: number) => void
  onSave: () => void
  onEdit: () => void
  isSaving: boolean
}

export function SeasonBudgetCard({
  seasonStart,
  seasonEnd,
  teamBudgetCap,
  disabled = false,
  hasSaved = false,
  onSeasonStartChange,
  onSeasonEndChange,
  onTeamBudgetCapChange,
  onSave,
  onEdit,
  isSaving,
}: SeasonBudgetCardProps) {
  return (
    <Card className="gap-0 rounded-[20px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <CardTitle className="flex items-center gap-2.5 text-xl font-semibold tracking-tight text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
            <CalendarDays className="h-4 w-4" />
          </span>
          Season &amp; Budget
        </CardTitle>
      </CardHeader>

      <CardContent className="grid gap-4 px-5 py-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-500" htmlFor="season-start">
              Season Start
            </Label>
            <Input
              id="season-start"
              type="date"
              value={seasonStart}
              disabled={disabled}
              onChange={(event) => onSeasonStartChange(event.target.value)}
              className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-500" htmlFor="season-end">
              Season End
            </Label>
            <Input
              id="season-end"
              type="date"
              value={seasonEnd}
              disabled={disabled}
              onChange={(event) => onSeasonEndChange(event.target.value)}
              className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-slate-500" htmlFor="team-budget-cap">
            Team Budget Cap
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base text-slate-500">
              $
            </span>
            <Input
              id="team-budget-cap"
              type="number"
              value={teamBudgetCap}
              disabled={disabled}
              onChange={(event) => onTeamBudgetCapChange(Number(event.target.value) || 0)}
              className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] pl-8 text-sm shadow-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {hasSaved && disabled ? (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              Configuration saved
            </span>
          ) : null}
          <Button
            size="sm"
            onClick={disabled ? onEdit : onSave}
            disabled={isSaving}
            className="w-fit rounded-lg bg-[#458bd1] px-4 text-sm shadow-[0_6px_14px_rgba(69,139,209,0.22)] hover:bg-[#3c7fc1]"
          >
            {disabled ? <PencilLine className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {disabled ? 'Edit Configuration' : isSaving ? 'Saving...' : 'Save Configuration'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
