'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Settings, Lock, Trash2, Archive, RefreshCw, Download } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './card'
import { Badge } from './badge'
import { Button } from './button'
import { Switch } from './switch'
import { Label } from './label'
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

/**
 * LeagueControlsTab - Admin interface for league-wide controls
 * 
 * TODO: Backend Integration
 * - GET /api/leagues/:leagueId/settings - Fetch current league settings
 * - PUT /api/leagues/:leagueId/settings - Update league settings
 * - POST /api/leagues/:leagueId/lock - Lock the league
 * - POST /api/leagues/:leagueId/archive - Archive the league
 * - POST /api/leagues/:leagueId/reset-scores - Reset all scores
 * - DELETE /api/leagues/:leagueId - Permanently delete league
 * - POST /api/leagues/:leagueId/export - Export league data (CSV/JSON)
 */
export function LeagueControlsTab() {
  const router = useRouter()
  const leagueName = 'Software Warriors'
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [settings, setSettings] = useState({
    allowNewMembers: true,
    allowTrades: true,
    publicLeaderboard: true,
    allowGradeDisputes: true,
  })

  const handleLockLeague = () => {
    // TODO: POST /api/leagues/:leagueId/lock
    toast.success('League has been locked. No changes can be made.')
  }

  const handleArchiveLeague = () => {
    // TODO: POST /api/leagues/:leagueId/archive
    toast.success('League has been archived successfully.')
  }

  const handleResetScores = () => {
    // TODO: POST /api/leagues/:leagueId/reset-scores
    toast.success('All scores have been reset to zero.')
  }

  return (
    <div className="space-y-6">
      {/* Current League Status */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Current League Status</span>
            <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Active</Badge>
            <span className="text-sm text-muted-foreground">Season started Aug 31, 2024</span>
          </div>
        </CardContent>
      </Card>

      {/* Action Cards Grid */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Lock className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <CardTitle className="text-base">Lock League</CardTitle>
                <CardDescription className="text-xs">Freeze all changes and settings</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Locking the league will freeze all team rosters, prevent new grade submissions, and
              disable scoring updates. This is typically done before final results are calculated.
            </p>
            <Button onClick={handleLockLeague}>
              <Lock className="h-4 w-4 mr-2" />
              Lock League
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Archive className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-base">Archive League</CardTitle>
                <CardDescription className="text-xs">Make league read-only and archive</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Archiving preserves all league data, scores, and history in a read-only state.
              Archived leagues appear in the History section and can be referenced for future seasons.
            </p>
            <Button onClick={handleArchiveLeague}>
              <Archive className="h-4 w-4 mr-2" />
              Archive League
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <Download className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <CardTitle className="text-base">Export League Data</CardTitle>
                <CardDescription className="text-xs">Download all league data as CSV or JSON</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Export complete league records including participant data, grades, scores, audit
              logs, and configuration. Useful for reporting or migration purposes.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => toast.success('Exporting CSV...')}>
                Export CSV
              </Button>
              <Button variant="outline" onClick={() => toast.success('Exporting JSON...')}>
                Export JSON
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <RefreshCw className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <CardTitle className="text-base">Reset League</CardTitle>
                <CardDescription className="text-xs">Clear all scores and start fresh</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Resetting will clear all grade submissions, scores, draft data, and activity history.
              Participants and configuration will be preserved. This action cannot be undone.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-amber-300 text-amber-700 hover:bg-amber-50">
                  <RefreshCw className="h-4 w-4 mr-2" />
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

      {/* Access Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Access Controls
          </CardTitle>
          <CardDescription>
            Manage who can access and interact with your league
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="font-medium">Allow New Members</Label>
              <p className="text-sm text-muted-foreground">Let new participants join the league</p>
            </div>
            <Switch
              checked={settings.allowNewMembers}
              onCheckedChange={(checked) => setSettings({ ...settings, allowNewMembers: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label className="font-medium">Allow Trades</Label>
              <p className="text-sm text-muted-foreground">Enable trading between team managers</p>
            </div>
            <Switch
              checked={settings.allowTrades}
              onCheckedChange={(checked) => setSettings({ ...settings, allowTrades: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label className="font-medium">Public Leaderboard</Label>
              <p className="text-sm text-muted-foreground">Show leaderboard to non-members</p>
            </div>
            <Switch
              checked={settings.publicLeaderboard}
              onCheckedChange={(checked) => setSettings({ ...settings, publicLeaderboard: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label className="font-medium">Allow Grade Disputes</Label>
              <p className="text-sm text-muted-foreground">Let members dispute grade verifications</p>
            </div>
            <Switch
              checked={settings.allowGradeDisputes}
              onCheckedChange={(checked) => setSettings({ ...settings, allowGradeDisputes: checked })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/50 bg-background">
        <CardHeader>
          <CardTitle className="text-base text-destructive">Danger Zone</CardTitle>
          <CardDescription>
            Permanently delete this league and all associated data. This action is irreversible.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 border border-destructive/30 rounded-lg bg-destructive/5">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-destructive/10">
                <Trash2 className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="font-medium text-destructive">Delete League Permanently</p>
                <p className="text-sm text-muted-foreground">This cannot be undone</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="border-destructive text-destructive hover:bg-destructive/10" 
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete League
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <DeleteLeagueDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        leagueName={leagueName}
        onConfirm={() => {
          // TODO: DELETE /api/leagues/:leagueId
          router.push('/leagues')
        }}
      />
    </div>
  )
}

