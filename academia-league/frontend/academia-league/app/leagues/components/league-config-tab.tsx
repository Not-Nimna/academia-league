'use client'

import { useState } from 'react'
import { Save } from 'lucide-react'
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
import { mockLeagues } from '@/lib/features/leagues/data/mock'

/**
 * LeagueConfigTab - Admin interface for configuring league settings
 * 
 * TODO: Backend Integration
 * - GET /api/leagues/:leagueId - Fetch league configuration
 * - PUT /api/leagues/:leagueId - Update league configuration
 * - Validate league name uniqueness
 * - Validate date ranges (end > start)
 */
export function LeagueConfigTab() {
  const league = mockLeagues[0]
  
  const [formData, setFormData] = useState({
    name: league.name,
    description: league.description,
    maxParticipants: league.maxParticipants,
    visibility: league.visibility,
    seasonStart: league.seasonStart,
    seasonEnd: league.seasonEnd,
    teamBudgetCap: league.teamBudgetCap,
    scoringModel: league.scoringModel,
  })

  const handleSave = () => {
    toast.success('League configuration saved!')
  }

return (
    <div className="grid grid-cols-2 gap-6">
      {/* League Details */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-xs">i</span>
            League Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">League Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-card"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="bg-card"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxParticipants">Max Participants</Label>
              <Input
                id="maxParticipants"
                type="number"
                value={formData.maxParticipants}
                onChange={(e) => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) })}
                className="bg-card"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="visibility">Visibility</Label>
              <Select 
                value={formData.visibility} 
                onValueChange={(value: 'public' | 'private' | 'department') => setFormData({ ...formData, visibility: value })}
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

      {/* Season & Budget */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-xs">$</span>
            Season & Budget
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
                onChange={(e) => setFormData({ ...formData, teamBudgetCap: parseInt(e.target.value) })}
                className="pl-7 bg-muted/50"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="scoringModel">Scoring Model</Label>
            <Select 
              value={formData.scoringModel} 
              onValueChange={(value: 'weighted_average' | 'points_based' | 'custom') => setFormData({ ...formData, scoringModel: value })}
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
          </div>

          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Configuration
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

