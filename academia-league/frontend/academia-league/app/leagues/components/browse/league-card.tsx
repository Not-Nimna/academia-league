'use client'

import { Users, Calendar, Trophy } from 'lucide-react'

import { Badge } from '@/app/leagues/components/ui/badge'
import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { Progress } from '@/app/leagues/components/ui/progress'
import type { League } from '@/lib/features/leagues/types'

interface LeagueCardProps {
  league: League
  actionLabel?: string
  onClick?: () => void
}

export function LeagueCard({
  league,
  actionLabel = 'View League',
  onClick,
}: LeagueCardProps) {
  const capacityPercent = (league.currentParticipants / league.maxParticipants) * 100
  
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-lg">{league.name}</h3>
              {league.visibility === 'private' && (
                <Badge variant="secondary" className="text-xs">Private</Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {league.description}
            </p>
          </div>
          {league.rank && (
            <div className="flex items-center gap-1 text-amber-600">
              <Trophy className="h-4 w-4" />
              <span className="font-semibold">#{league.rank}</span>
              <span className="text-muted-foreground text-sm">{league.currentParticipants.toLocaleString()}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{league.currentParticipants}/{league.maxParticipants} members</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>{league.semester}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {league.courseTags.map(tag => (
            <Badge key={tag} variant="outline" className="text-xs font-normal">
              {tag}
            </Badge>
          ))}
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Capacity</span>
            <span>{Math.round(capacityPercent)}%</span>
          </div>
          <Progress value={capacityPercent} className="h-2" />
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <span className={`text-sm font-medium ${
            league.status === 'active' ? 'text-success' : 
            league.status === 'upcoming' ? 'text-warning' : 
            'text-muted-foreground'
          }`}>
            {league.status.charAt(0).toUpperCase() + league.status.slice(1)}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={(event) => {
              event.stopPropagation()
              onClick?.()
            }}
          >
            {actionLabel}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
