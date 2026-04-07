'use client'

import { useEffect, useState } from 'react'
import { Play, Pause, Lock, RotateCcw, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Button } from './button'
import { Badge } from './badge'
import { Label } from './label'
import { Input } from './input'
import { Avatar, AvatarFallback } from './avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select'
import { LEAGUES_API } from '@/lib/features/leagues'
import type { DraftSettings } from '@/lib/features/leagues'
import { toast } from 'sonner'

/**
 * DraftControlsTab - Admin interface for managing league drafts
 * 
 * TODO: Backend Integration
 * - GET /api/leagues/:leagueId/draft - Fetch draft settings and status
 * - PUT /api/leagues/:leagueId/draft/settings - Update draft settings
 * - POST /api/leagues/:leagueId/draft/start - Start the draft
 * - POST /api/leagues/:leagueId/draft/pause - Pause the draft
 * - POST /api/leagues/:leagueId/draft/lock - Lock the draft
 * - POST /api/leagues/:leagueId/draft/reset - Reset draft data
 * - PUT /api/leagues/:leagueId/draft/order - Update draft order
 * - POST /api/leagues/:leagueId/draft/randomize - Randomize draft order
 */
interface DraftControlsTabProps {
  leagueId: string
  leagueName: string
}

export function DraftControlsTab({ leagueId, leagueName }: DraftControlsTabProps) {
  const [draftType, setDraftType] = useState('snake')
  const [timePerPick, setTimePerPick] = useState('60')
  const [rounds, setRounds] = useState('8')
  const [draftSettings, setDraftSettings] = useState<DraftSettings | null>(null)

  useEffect(() => {
    let cancelled = false

    void LEAGUES_API.getDraftSettings(leagueId).then((settings) => {
      if (cancelled) return
      setDraftSettings(settings)
      if (settings) {
        setDraftType(() => 'snake')
        setTimePerPick(String(settings.timePerPick))
        setRounds(String(settings.rounds))
      }
    })

    return () => {
      cancelled = true
    }
  }, [leagueId])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'scheduled':
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Upcoming</Badge>
      case 'in_progress':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">In Progress</Badge>
      case 'completed':
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Completed</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const refreshDraft = async () => {
    const settings = await LEAGUES_API.getDraftSettings(leagueId)
    setDraftSettings(settings)
  }

  return (
    <div className="space-y-6">
      {/* Draft Status Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                <Play className="h-5 w-5 text-amber-700" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">Draft Status for {leagueName}</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  {draftSettings
                    ? `Current round ${draftSettings.currentRound ?? 1}, pick ${draftSettings.currentPick ?? 1}`
                    : 'No draft session has been configured for this league yet.'}
                </p>
              </div>
            </div>
            {getStatusBadge(draftSettings?.status ?? 'not_configured')}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons - Grid of 4 */}
      <div className="grid grid-cols-4 gap-4">
        <button
          type="button"
          className="text-left"
          onClick={async () => {
            try {
              await LEAGUES_API.startDraft(leagueId)
              await refreshDraft()
              toast.success(`Started the draft for ${leagueName}`)
            } catch (error) {
              toast.error(error instanceof Error ? error.message : 'Could not start draft')
            }
          }}
        >
        <Card className="text-center p-6">
          <div className="flex flex-col items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
              <Play className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-sm">Start Draft</p>
              <p className="text-xs text-muted-foreground">Begin the draft process</p>
            </div>
          </div>
        </Card>
        </button>
        <button
          type="button"
          className="text-left"
          onClick={async () => {
            try {
              await LEAGUES_API.pauseDraft(leagueId)
              await refreshDraft()
              toast.success(`Paused the draft for ${leagueName}`)
            } catch (error) {
              toast.error(error instanceof Error ? error.message : 'Could not pause draft')
            }
          }}
        >
        <Card className="text-center p-6">
          <div className="flex flex-col items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
              <Pause className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-sm">Pause Draft</p>
              <p className="text-xs text-muted-foreground">Temporarily halt drafting</p>
            </div>
          </div>
        </Card>
        </button>
        <button
          type="button"
          className="text-left"
          onClick={async () => {
            try {
              await LEAGUES_API.lockDraft(leagueId)
              await refreshDraft()
              toast.success(`Locked the draft for ${leagueName}`)
            } catch (error) {
              toast.error(error instanceof Error ? error.message : 'Could not lock draft')
            }
          }}
        >
        <Card className="text-center p-6">
          <div className="flex flex-col items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-amber-100 flex items-center justify-center">
              <Lock className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <p className="font-medium text-sm">Lock Draft</p>
              <p className="text-xs text-muted-foreground">Finalize all selections</p>
            </div>
          </div>
        </Card>
        </button>
        <button
          type="button"
          className="text-left"
          onClick={async () => {
            try {
              await LEAGUES_API.resetDraft(leagueId)
              await refreshDraft()
              toast.success(`Reset the draft for ${leagueName}`)
            } catch (error) {
              toast.error(error instanceof Error ? error.message : 'Could not reset draft')
            }
          }}
        >
        <Card className="text-center p-6">
          <div className="flex flex-col items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-red-100 flex items-center justify-center">
              <RotateCcw className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="font-medium text-sm">Reset Draft</p>
              <p className="text-xs text-muted-foreground">Clear all draft data</p>
            </div>
          </div>
        </Card>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Draft Settings */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Draft Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Draft Type</Label>
              <Select value={draftType} onValueChange={setDraftType}>
                <SelectTrigger className="bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="snake">Snake Draft</SelectItem>
                  <SelectItem value="linear">Linear Draft</SelectItem>
                  <SelectItem value="auction">Auction Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Time Per Pick</Label>
              <Select value={timePerPick} onValueChange={setTimePerPick}>
                <SelectTrigger className="bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 seconds</SelectItem>
                  <SelectItem value="60">60 seconds</SelectItem>
                  <SelectItem value="90">90 seconds</SelectItem>
                  <SelectItem value="120">120 seconds</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Rounds</Label>
              <Input 
                type="number" 
                value={rounds} 
                onChange={(e) => setRounds(e.target.value)}
                className="bg-card"
              />
            </div>

            <Button
              onClick={async () => {
                try {
                  await LEAGUES_API.updateDraftSettings(leagueId, {
                    timePerPick: Number(timePerPick),
                    rounds: Number(rounds),
                    snakeDraft: draftType === 'snake',
                  })
                  await refreshDraft()
                  toast.success(`Saved draft settings for ${leagueName}`)
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : 'Could not save draft settings')
                }
              }}
            >
              Save Draft Settings
            </Button>
          </CardContent>
        </Card>

        {/* Draft Order */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Draft Order</CardTitle>
              <Button
                variant="link"
                size="sm"
                className="text-primary p-0 h-auto"
                onClick={async () => {
                  try {
                    await LEAGUES_API.randomizeDraftOrder(leagueId)
                    await refreshDraft()
                    toast.success(`Draft order randomized for ${leagueName}`)
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : 'Could not randomize draft order')
                  }
                }}
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Randomize
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {(draftSettings?.draftOrder ?? []).map(entry => (
              <div 
                key={entry.order}
                className="flex items-center gap-3 py-2 border-b border-border last:border-0"
              >
                <span className="w-6 text-sm text-muted-foreground">
                  {entry.order}
                </span>
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">{entry.avatarInitials}</AvatarFallback>
                </Avatar>
                <span className="text-sm">{entry.playerName}</span>
              </div>
            ))}
            {!draftSettings ? (
              <p className="text-sm text-muted-foreground">
                Once the backend draft session is created, the order will appear here.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

