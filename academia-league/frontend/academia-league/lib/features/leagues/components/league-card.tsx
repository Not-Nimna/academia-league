'use client'

import Link from 'next/link'
import { Calendar, Trophy, Users } from 'lucide-react'
import { Badge } from './badge'
import { Button } from './button'
import { Card, CardContent } from './card'
import { Progress } from './progress'
import type { LeagueCardProps } from '../types'

export function LeagueCard({ league, onClick }: LeagueCardProps) {
  const capacityPercent =
    (league.currentParticipants / league.maxParticipants) * 100

  return (
    <Card className="cursor-pointer transition-shadow hover:shadow-md" onClick={onClick}>
      <CardContent className="p-6">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex-1">
            <div className="mb-1 flex items-center gap-2">
              <h3 className="text-lg font-semibold">{league.name}</h3>
              {league.visibility === 'private' && (
                <Badge variant="secondary" className="text-xs">
                  Private
                </Badge>
              )}
            </div>
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {league.description}
            </p>
          </div>
          {league.rank && (
            <div className="flex items-center gap-1 text-amber-600">
              <Trophy className="h-4 w-4" />
              <span className="font-semibold">#{league.rank}</span>
              <span className="text-sm text-muted-foreground">
                {league.currentParticipants.toLocaleString()}
              </span>
            </div>
          )}
        </div>

        <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>
              {league.currentParticipants}/{league.maxParticipants} members
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>{league.semester}</span>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {league.courseTags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs font-normal">
              {tag}
            </Badge>
          ))}
        </div>

        <div className="mb-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Capacity</span>
            <span>{Math.round(capacityPercent)}%</span>
          </div>
          <Progress value={capacityPercent} className="h-2" />
        </div>

        <div className="flex items-center justify-between border-t pt-2">
          <span
            className={`text-sm font-medium ${
              league.status === 'active'
                ? 'text-success'
                : league.status === 'upcoming'
                  ? 'text-warning'
                  : 'text-muted-foreground'
            }`}
          >
            {league.status.charAt(0).toUpperCase() + league.status.slice(1)}
          </span>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/dashboard?league=${league.id}`}>View League</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
