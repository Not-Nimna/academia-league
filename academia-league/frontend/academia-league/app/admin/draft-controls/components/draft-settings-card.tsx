'use client'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import { Input } from '@/app/leagues/components/ui/input'
import { Label } from '@/app/leagues/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/leagues/components/ui/select'

interface DraftSettingsCardProps {
  draftType: string
  timePerPick: string
  rounds: string
  isSaving: boolean
  onDraftTypeChange: (value: string) => void
  onTimePerPickChange: (value: string) => void
  onRoundsChange: (value: string) => void
  onSave: () => void
}

export function DraftSettingsCard({
  draftType,
  timePerPick,
  rounds,
  isSaving,
  onDraftTypeChange,
  onTimePerPickChange,
  onRoundsChange,
  onSave,
}: DraftSettingsCardProps) {
  return (
    <Card className="gap-0 rounded-[20px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <CardTitle className="text-xl font-semibold tracking-tight text-slate-900">
          Draft Settings
        </CardTitle>
      </CardHeader>

      <CardContent className="grid gap-4 px-5 py-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium text-slate-500">Draft Type</Label>
          <Select value={draftType} onValueChange={onDraftTypeChange}>
            <SelectTrigger className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="snake">Snake Draft</SelectItem>
              <SelectItem value="linear">Linear Draft</SelectItem>
              <SelectItem value="auction">Auction Draft</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-slate-500">Time Per Pick</Label>
          <Select value={timePerPick} onValueChange={onTimePerPickChange}>
            <SelectTrigger className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30 seconds</SelectItem>
              <SelectItem value="60">60 seconds</SelectItem>
              <SelectItem value="90">90 seconds</SelectItem>
              <SelectItem value="120">120 seconds</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-slate-500">Rounds</Label>
          <Input
            type="number"
            value={rounds}
            onChange={(event) => onRoundsChange(event.target.value)}
            className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
          />
        </div>

        <Button
          size="sm"
          onClick={onSave}
          disabled={isSaving}
          className="w-fit rounded-lg bg-[#458bd1] px-4 text-sm shadow-[0_6px_14px_rgba(69,139,209,0.22)] hover:bg-[#3c7fc1]"
        >
          {isSaving ? 'Saving...' : 'Save Draft Settings'}
        </Button>
      </CardContent>
    </Card>
  )
}
