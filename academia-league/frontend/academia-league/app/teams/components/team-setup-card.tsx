'use client'

import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import { Input } from '@/app/leagues/components/ui/input'
import { Label } from '@/app/leagues/components/ui/label'
import type { League } from '@/lib/features/leagues/types'
import { createCurrentUserTeamForLeague } from '@/lib/features/teams/api'

export function TeamSetupCard({
  league,
  onCreated,
}: Readonly<{
  league: League
  onCreated: () => Promise<unknown>
}>) {
  const [teamName, setTeamName] = useState(`${league.name} Team`)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleCreateTeam = async () => {
    if (!teamName.trim()) {
      toast.error('Team name is required')
      return
    }

    setIsSubmitting(true)
    try {
      await createCurrentUserTeamForLeague(league.id, teamName.trim())
      await onCreated()
      toast.success('Team created')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create team')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <CardTitle className="flex items-center gap-2 text-[1.35rem] tracking-[-0.03em] text-slate-900">
          <Sparkles className="h-5 w-5 text-sky-600" />
          Create Your Team
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 px-6 py-6">
        <p className="max-w-2xl text-sm leading-6 text-slate-600">
          You&apos;re in <span className="font-semibold text-slate-900">{league.name}</span>.
          Name your team first, then you can start building your roster with the seeded course profiles.
        </p>
        <div className="max-w-xl space-y-2">
          <Label htmlFor="team-name" className="text-sm font-medium text-slate-500">
            Team Name
          </Label>
          <Input
            id="team-name"
            value={teamName}
            onChange={(event) => setTeamName(event.target.value)}
            className="h-12 rounded-[16px] border-[#ddd5c6] bg-white text-sm shadow-none"
            placeholder="Enter your team name"
            maxLength={40}
          />
        </div>
        <div className="flex justify-end">
          <Button
            className="h-11 rounded-[16px] bg-[#458bd1] px-6 text-sm font-medium text-white hover:bg-[#3b7fbe]"
            disabled={isSubmitting || !teamName.trim()}
            onClick={() => void handleCreateTeam()}
          >
            {isSubmitting ? 'Creating...' : 'Create team'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
