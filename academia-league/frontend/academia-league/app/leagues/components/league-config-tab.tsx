'use client'

import { useEffect, useState } from 'react'
import { Plus, Save } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Button } from './button'
import { Input } from './input'
import { Label } from './label'
import { Textarea } from './textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select'
import { toast } from 'sonner'
import type { League } from '@/lib/features/leagues'

interface LeagueConfigTabProps {
  league?: League
  mode?: 'create' | 'edit'
  onCreate?: (leagueDraft: Partial<League>) => void | Promise<void>
  onSave?: (leagueDraft: Partial<League>) => void | Promise<void>
}

function getInitialFormData(league?: League) {
  return {
    name: league?.name ?? '',
    description: league?.description ?? '',
    maxParticipants: league?.maxParticipants ?? 20,
    visibility: league?.visibility ?? 'private',
    seasonStart: league?.seasonStart ?? '',
    seasonEnd: league?.seasonEnd ?? '',
    teamBudgetCap: league?.teamBudgetCap ?? 1000,
    scoringModel: league?.scoringModel ?? 'weighted_average',
  }
}

export function LeagueConfigTab({
  league,
  mode = 'edit',
  onCreate,
  onSave,
}: LeagueConfigTabProps) {
  const [formData, setFormData] = useState(getInitialFormData(league))
  const isCreateMode = mode === 'create'
  const isActiveSeason = !isCreateMode && league?.status === 'active'

  useEffect(() => {
    setFormData(getInitialFormData(league))
  }, [league])

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error('League name is required')
      return
    }

    const payload: Partial<League> = {
      name: formData.name,
      description: formData.description,
      maxParticipants: formData.maxParticipants,
      visibility: formData.visibility,
      seasonStart: formData.seasonStart,
      seasonEnd: formData.seasonEnd,
      teamBudgetCap: formData.teamBudgetCap,
      scoringModel: formData.scoringModel,
    }

    if (isCreateMode) {
      await onCreate?.(payload)
      toast.success(`Created ${formData.name}`)
      return
    }

    await onSave?.(payload)
    toast.success(`Saved configuration for ${formData.name}`)
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/10 text-[10px]">
              i
            </span>
            {isCreateMode ? 'Create League' : 'League Details'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="name">League Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-card"
              placeholder="Spring Scholars"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="bg-card"
              placeholder="Describe the league, audience, and semester goals."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxParticipants">Max Participants</Label>
              <Input
                id="maxParticipants"
                type="number"
                value={formData.maxParticipants}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maxParticipants: Number.parseInt(e.target.value, 10) || 0,
                  })
                }
                className="bg-card"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="visibility">Visibility</Label>
              <Select
                value={formData.visibility}
                onValueChange={(value: 'public' | 'private' | 'department') =>
                  setFormData({ ...formData, visibility: value })
                }
              >
                <SelectTrigger className="bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="department">Department</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/10 text-[10px]">
              $
            </span>
            Season, Budget, and Rules
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="seasonStart">Season Start</Label>
              <Input
                id="seasonStart"
                type="date"
                value={formData.seasonStart}
                onChange={(e) => setFormData({ ...formData, seasonStart: e.target.value })}
                className="bg-card"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="seasonEnd">Season End</Label>
              <Input
                id="seasonEnd"
                type="date"
                value={formData.seasonEnd}
                onChange={(e) => setFormData({ ...formData, seasonEnd: e.target.value })}
                className="bg-card"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="teamBudgetCap">Team Budget Cap</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                id="teamBudgetCap"
                type="number"
                value={formData.teamBudgetCap}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    teamBudgetCap: Number.parseInt(e.target.value, 10) || 0,
                  })
                }
                className="bg-card pl-7"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="scoringModel">Scoring Model</Label>
            <Select
              value={formData.scoringModel}
              onValueChange={(value: 'weighted_average' | 'points_based' | 'custom') =>
                setFormData({ ...formData, scoringModel: value })
              }
              disabled={isActiveSeason}
            >
              <SelectTrigger className="bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weighted_average">Weighted Average</SelectItem>
                <SelectItem value="points_based">Points Based</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
            {isActiveSeason ? (
              <p className="text-sm text-muted-foreground">
                Scoring rules are locked once the season is active. Create a new league if you need a new rule set.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Choose the scoring approach before the season starts.
              </p>
            )}
          </div>

          <Button onClick={handleSubmit} className="h-8 px-3 text-xs">
            {isCreateMode ? (
              <Plus className="mr-1.5 h-3.5 w-3.5" />
            ) : (
              <Save className="mr-1.5 h-3.5 w-3.5" />
            )}
            {isCreateMode ? 'Create League' : 'Save Configuration'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
