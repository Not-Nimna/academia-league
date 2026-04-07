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
  visibility: League['visibility']
  onNameChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onMaxParticipantsChange: (value: number) => void
  onVisibilityChange: (value: League['visibility']) => void
}

export function LeagueDetailsCard({
  name,
  description,
  maxParticipants,
  visibility,
  onNameChange,
  onDescriptionChange,
  onMaxParticipantsChange,
  onVisibilityChange,
}: LeagueDetailsCardProps) {
  return (
    <Card className="gap-0 rounded-[24px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-7 py-6">
        <CardTitle className="flex items-center gap-3 text-3xl font-bold tracking-[-0.03em] text-slate-900">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eaf2ff] text-[#458bd1]">
            <Settings2 className="h-5 w-5" />
          </span>
          League Details
        </CardTitle>
      </CardHeader>

      <CardContent className="grid gap-6 px-7 py-6">
        <div className="space-y-2">
          <Label className="text-lg font-medium text-slate-500" htmlFor="league-name">
            League Name
          </Label>
          <Input
            id="league-name"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            className="h-12 rounded-[14px] border-[#e5ddcf] bg-[#f7f3ea] text-lg shadow-none"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-lg font-medium text-slate-500" htmlFor="league-description">
            Description
          </Label>
          <Textarea
            id="league-description"
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
            rows={4}
            className="min-h-[132px] rounded-[14px] border-[#e5ddcf] bg-[#f7f3ea] text-lg shadow-none"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-lg font-medium text-slate-500" htmlFor="league-capacity">
              Max Participants
            </Label>
            <Input
              id="league-capacity"
              type="number"
              value={maxParticipants}
              onChange={(event) => onMaxParticipantsChange(Number(event.target.value) || 0)}
              className="h-12 rounded-[14px] border-[#e5ddcf] bg-[#f7f3ea] text-lg shadow-none"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-lg font-medium text-slate-500" htmlFor="league-visibility">
              Visibility
            </Label>
            <Select value={visibility} onValueChange={onVisibilityChange}>
              <SelectTrigger
                id="league-visibility"
                className="h-12 rounded-[14px] border-[#e5ddcf] bg-[#f7f3ea] text-lg shadow-none"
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
