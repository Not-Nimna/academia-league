'use client'

import { Settings2 } from 'lucide-react'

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
import { Textarea } from '@/app/leagues/components/ui/textarea'
import type { League } from '@/lib/features/leagues/types'

interface LeagueDetailsCardProps {
  name: string
  description: string
  maxParticipants: number
  maxRosterSize: number
  visibility: League['visibility']
  disabled?: boolean
  onNameChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onMaxParticipantsChange: (value: number) => void
  onMaxRosterSizeChange: (value: number) => void
  onVisibilityChange: (value: League['visibility']) => void
}

export function LeagueDetailsCard({
  name,
  description,
  maxParticipants,
  maxRosterSize,
  visibility,
  disabled = false,
  onNameChange,
  onDescriptionChange,
  onMaxParticipantsChange,
  onMaxRosterSizeChange,
  onVisibilityChange,
}: LeagueDetailsCardProps) {
  return (
    <Card className="gap-0 rounded-[20px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <CardTitle className="flex items-center gap-2.5 text-xl font-semibold tracking-tight text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
            <Settings2 className="h-4 w-4" />
          </span>
          League Details
        </CardTitle>
      </CardHeader>

      <CardContent className="grid gap-4 px-5 py-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium text-slate-500" htmlFor="league-name">
            League Name
          </Label>
          <Input
            id="league-name"
            value={name}
            disabled={disabled}
            onChange={(event) => onNameChange(event.target.value)}
            className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-slate-500" htmlFor="league-description">
            Description
          </Label>
          <Textarea
            id="league-description"
            value={description}
            disabled={disabled}
            onChange={(event) => onDescriptionChange(event.target.value)}
            rows={4}
            className="min-h-[112px] rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-500" htmlFor="league-capacity">
              Number of Teams
            </Label>
            <Input
              id="league-capacity"
              type="number"
              value={maxParticipants}
              disabled={disabled}
              onChange={(event) => onMaxParticipantsChange(Number(event.target.value) || 0)}
              className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-500" htmlFor="league-roster-size">
              Max Roster Size
            </Label>
            <Input
              id="league-roster-size"
              type="number"
              min={1}
              value={maxRosterSize}
              disabled={disabled}
              onChange={(event) => onMaxRosterSizeChange(Number(event.target.value) || 0)}
              className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label className="text-sm font-medium text-slate-500" htmlFor="league-visibility">
              Visibility
            </Label>
            <Select value={visibility} onValueChange={onVisibilityChange} disabled={disabled}>
              <SelectTrigger
                id="league-visibility"
                className="h-10 rounded-[12px] border-[#e5ddcf] bg-[#f7f3ea] text-sm shadow-none"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="private">Private</SelectItem>
                <SelectItem value="public">Public</SelectItem>
                <SelectItem value="department">Department</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
