'use client'

import { ExternalLink } from 'lucide-react'
import { Badge } from '@/lib/features/leagues/components/badge'
import { Button } from '@/lib/features/leagues/components/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/lib/features/leagues/components/select'
import type { League } from '@/lib/features/leagues/types'

type TeamPageHeaderProps = {
  currentLeague: League
  leagues: League[]
  selectedLeagueId: string
  onLeagueChange: (leagueId: string) => void
}

export function TeamPageHeader({
  currentLeague,
  leagues,
  selectedLeagueId,
  onLeagueChange,
}: TeamPageHeaderProps) {
  const badgeClassName =
    currentLeague.status === 'active'
      ? 'bg-green-100 text-green-700 hover:bg-green-100'
      : 'bg-amber-100 text-amber-700 hover:bg-amber-100'

  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold">Manage Your Team</h1>
        <Select value={selectedLeagueId} onValueChange={onLeagueChange}>
          <SelectTrigger className="w-48 border-border bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {leagues.map((league) => (
              <SelectItem key={league.id} value={league.id}>
                {league.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Badge className={badgeClassName}>
          {currentLeague.status.charAt(0).toUpperCase() + currentLeague.status.slice(1)}
        </Badge>
      </div>

      <Button>
        <ExternalLink className="mr-2 h-4 w-4" />
        View League Dashboard
      </Button>
    </div>
  )
}
