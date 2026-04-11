'use client'

import { useEffect, useState } from 'react'
import { Check, PencilLine } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from "@/app/leagues/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import { Input } from "@/app/leagues/components/ui/input";
import { Label } from "@/app/leagues/components/ui/label";
import {
  getCurrentUserTeamForLeague,
  renameCurrentUserTeam,
} from '@/lib/features/teams/api'

export function TeamSettingsTab({ leagueId }: Readonly<{ leagueId: string }>) {
  const [teamId, setTeamId] = useState<string | null>(null)
  const [teamName, setTeamName] = useState('')
  const [savedName, setSavedName] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    setIsLoading(true)
    setError(null)

    void getCurrentUserTeamForLeague(leagueId)
      .then((team) => {
        if (cancelled) return

        if (!team) {
          setTeamId(null)
          setTeamName('')
          setSavedName('')
          setError('Your team is still being prepared for this league.')
          return
        }

        setTeamId(String(team.id))
        setTeamName(team.name)
        setSavedName(team.name)
      })
      .catch((nextError: unknown) => {
        if (cancelled) return
        setError(nextError instanceof Error ? nextError.message : 'Could not load team settings')
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [leagueId])

  const hasChanges = teamName.trim() !== '' && teamName.trim() !== savedName

  const handleSaveTeamName = async () => {
    if (!teamName.trim()) {
      toast.error('Team name cannot be empty')
      return
    }

    setIsSaving(true)
    try {
      const updatedTeam = await renameCurrentUserTeam(leagueId, teamName.trim())
      setTeamId(String(updatedTeam.id))
      setTeamName(updatedTeam.name)
      setSavedName(updatedTeam.name)
      toast.success('Team name updated')
    } catch (nextError) {
      toast.error(nextError instanceof Error ? nextError.message : 'Could not update team name')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
        <CardHeader className="border-b border-slate-200/80 px-6 py-5">
          <CardTitle className="flex items-center gap-2 text-[1.35rem] tracking-[-0.03em] text-slate-900">
            <PencilLine className="h-5 w-5 text-sky-600" />
            Team Name
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5 px-6 py-6">
          {isLoading ? (
            <p className="text-sm text-slate-500">Loading team settings...</p>
          ) : error ? (
            <div className="rounded-[20px] border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-700">
              {error}
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-slate-800">Current Team Name</Label>
                <Input
                  value={teamName}
                  onChange={(event) => setTeamName(event.target.value)}
                  className="h-12 rounded-2xl border-slate-200 bg-white px-4 text-base shadow-sm"
                  maxLength={40}
                />
                <p className="text-xs text-slate-500">
                  {teamId ? `Team #${teamId}` : 'Team will appear here once created'} · {teamName.length}/40 characters
                </p>
              </div>

              <div className="rounded-[22px] border border-slate-200 bg-slate-50/70 px-5 py-4 text-sm leading-6 text-slate-600">
                This is the team name other league members will see across roster views, analytics, and leaderboards.
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button
                  variant="outline"
                  className="rounded-full border-[#ddd5c6] bg-white px-5 text-slate-700 hover:bg-slate-50"
                  onClick={() => setTeamName(savedName)}
                  disabled={!hasChanges || isSaving}
                >
                  Reset
                </Button>
                <Button
                  className="rounded-full bg-[#458bd1] px-6 text-white hover:bg-[#3b7fbe]"
                  onClick={() => void handleSaveTeamName()}
                  disabled={!hasChanges || isSaving}
                >
                  <Check className="mr-2 h-4 w-4" />
                  {isSaving ? 'Saving...' : 'Save Team Name'}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
