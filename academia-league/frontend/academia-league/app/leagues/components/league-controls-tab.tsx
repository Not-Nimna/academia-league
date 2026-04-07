'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, Trash2, Archive, RefreshCw, Download } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './card'
import { Badge } from './badge'
import { Button } from './button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert-dialog'
import { toast } from 'sonner'
import { DeleteLeagueDialog } from './delete-league-dialog'
import { LEAGUES_API } from '@/lib/features/leagues'
import type { League } from '@/lib/features/leagues'

/**
 * LeagueControlsTab - Admin interface for league-wide controls
 * 
 * TODO: Backend Integration
 * - POST /api/leagues/:leagueId/lock - Lock the league
 * - POST /api/leagues/:leagueId/archive - Archive the league
 * - POST /api/leagues/:leagueId/reset-scores - Reset all scores
 * - DELETE /api/leagues/:leagueId - Permanently delete league
 * - POST /api/leagues/:leagueId/export - Export league data (CSV/JSON)
 */
interface LeagueControlsTabProps {
  league: League
  onLeagueUpdated?: (league: League) => void
  onLeagueDeleted?: (leagueId: string) => void
}

export function LeagueControlsTab({
  league,
  onLeagueUpdated,
  onLeagueDeleted,
}: LeagueControlsTabProps) {
  const router = useRouter()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const handleLockLeague = async () => {
    try {
      const updatedLeague = await LEAGUES_API.lockLeague(league.id)
      onLeagueUpdated?.(updatedLeague)
      toast.success(`${updatedLeague.name} has been locked. No changes can be made.`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not lock league')
    }
  }

  const handleArchiveLeague = async () => {
    try {
      const updatedLeague = await LEAGUES_API.archiveLeague(league.id)
      onLeagueUpdated?.(updatedLeague)
      toast.success(`${updatedLeague.name} has been archived successfully.`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not archive league')
    }
  }

  const handleResetScores = async () => {
    try {
      await LEAGUES_API.resetLeague(league.id)
      toast.success(`All scores for ${league.name} have been reset.`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not reset league')
    }
  }

  return (
    <div className="space-y-4">
      {/* Current League Status */}
      <Card>
        <CardContent className="p-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-medium">Current League Status</span>
            <Badge className="bg-green-100 text-green-700 hover:bg-green-100 text-[11px]">{league.status}</Badge>
            <span className="text-xs text-muted-foreground">
              {league.name} | season started {league.seasonStart}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Action Cards Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100">
                <Lock className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <CardTitle className="text-base">Lock League</CardTitle>
                <CardDescription className="text-xs">Freeze all changes and settings</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-sm text-muted-foreground">
              Locking the league will freeze all team rosters, prevent new grade submissions, and
              disable scoring updates. This is typically done before final results are calculated.
            </p>
            <Button onClick={handleLockLeague} className="h-8 px-3 text-xs">
              <Lock className="mr-1.5 h-3.5 w-3.5" />
              Lock League
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100">
                <Archive className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-base">Archive League</CardTitle>
                <CardDescription className="text-xs">Make league read-only and archive</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-sm text-muted-foreground">
              Archiving preserves all league data, scores, and history in a read-only state.
              Archived leagues appear in the History section and can be referenced for future seasons.
            </p>
            <Button onClick={handleArchiveLeague} className="h-8 px-3 text-xs">
              <Archive className="mr-1.5 h-3.5 w-3.5" />
              Archive League
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                <Download className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <CardTitle className="text-base">Export League Data</CardTitle>
                <CardDescription className="text-xs">Download all league data as CSV or JSON</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-sm text-muted-foreground">
              Export complete league records including participant data, grades, scores, audit
              logs, and configuration. Useful for reporting or migration purposes.
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    await LEAGUES_API.exportLeague(league.id)
                    toast.success('League export is ready from the backend snapshot.')
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : 'Could not export league')
                  }
                }}
                className="h-8 px-3 text-xs"
              >
                Export CSV
              </Button>
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    await LEAGUES_API.exportLeague(league.id)
                    toast.success('League JSON export is ready from the backend snapshot.')
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : 'Could not export league')
                  }
                }}
                className="h-8 px-3 text-xs"
              >
                Export JSON
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100">
                <RefreshCw className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <CardTitle className="text-base">Reset League</CardTitle>
                <CardDescription className="text-xs">Clear all scores and start fresh</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-sm text-muted-foreground">
              Resetting will clear all grade submissions, scores, draft data, and activity history.
              Participants and configuration will be preserved. This action cannot be undone.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="h-8 border-amber-300 px-3 text-xs text-amber-700 hover:bg-amber-50">
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                  Reset League
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset All League Data?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will clear all scores, submissions, and activity. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleResetScores}>Reset</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>

      {/* Danger Zone */}
      <Card className="border-destructive/50 bg-background">
        <CardHeader>
          <CardTitle className="text-base text-destructive">Danger Zone</CardTitle>
          <CardDescription>
            Permanently delete this league and all associated data. This action is irreversible.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-destructive/10 p-2">
                <Trash2 className="h-4 w-4 text-destructive" />
              </div>
              <div>
                <p className="font-medium text-destructive">Delete League Permanently</p>
                <p className="text-xs text-muted-foreground">This cannot be undone</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="h-8 border-destructive px-3 text-xs text-destructive hover:bg-destructive/10" 
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Delete League
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <DeleteLeagueDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        leagueName={league.name}
        onConfirm={async () => {
          try {
            await LEAGUES_API.deleteLeague(league.id)
            onLeagueDeleted?.(league.id)
            toast.success(`${league.name} has been deleted.`)
            router.push('/admin')
          } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Could not delete league')
          }
        }}
      />
    </div>
  )
}

