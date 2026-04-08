'use client'

import { Calendar } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/app/leagues/components/ui/badge'
import { Button } from '@/app/leagues/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/app/leagues/components/ui/dialog'
import type { League } from '@/lib/features/leagues/types'

interface JoinLeagueDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  league: League | null
  mode?: 'participant' | 'admin'
  onJoin?: (leagueId: string) => void
}

export function JoinLeagueDialog({
  open,
  onOpenChange,
  league,
  mode = 'participant',
  onJoin,
}: JoinLeagueDialogProps) {
  if (!league) return null

  const capacityPercent = Math.round(
    (league.currentParticipants / league.maxParticipants) * 100,
  )

  const handleJoin = () => {
    onJoin?.(league.id)
    toast.success(
      mode === 'admin'
        ? `Opened ${league.name} for admin management.`
        : `Successfully joined ${league.name}!`,
    )
    onOpenChange(false)
  }

  const handleJoinAndView = () => {
    handleJoin()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle>{league.name}</DialogTitle>
            {league.visibility === 'private' ? (
              <Badge variant="secondary">Private</Badge>
            ) : null}
          </div>
          <DialogDescription>
            {mode === 'admin'
              ? `Select this league to open the admin controls for ${league.semester}.`
              : `Managed by league admin - ${league.semester}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {league.currentParticipants}/{league.maxParticipants} members
            </span>
            <span>Capacity {capacityPercent}%</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {league.courseTags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>

          {mode === 'participant' ? (
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="text-sm">
                <span className="text-muted-foreground">Your Rank: </span>
                <span className="font-medium">Not yet joined</span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Your Points: </span>
                <span className="font-medium">-</span>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
              Opening this league takes you into the admin control area for league setup,
              participants, scoring, and activity.
            </div>
          )}

          {league.status === 'upcoming' ? (
            <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-600">
              <Calendar className="h-4 w-4" />
              <span>League opens soon</span>
            </div>
          ) : null}
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {mode === 'admin' ? (
            <Button onClick={handleJoin}>Manage League</Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleJoin}>
                Join League
              </Button>
              <Button onClick={handleJoinAndView}>Join and View League</Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
