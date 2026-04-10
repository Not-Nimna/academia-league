'use client'

import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import { Badge } from "@/app/leagues/components/ui/badge";
import { Button } from "@/app/leagues/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/leagues/components/ui/select";
import type { League } from '@/lib/features/leagues/types'
import type { BackendTeamRecord } from '@/lib/features/teams/api'

type TeamPageHeaderProps = {
  currentLeague: League
  currentTeam: BackendTeamRecord | null
  leagues: League[]
  selectedLeagueId: string
  onLeagueChange: (leagueId: string) => void
}

export function TeamPageHeader({
  currentLeague,
  currentTeam,
  leagues,
  selectedLeagueId,
  onLeagueChange,
}: TeamPageHeaderProps) {
  const badgeClassName =
    currentLeague.status === 'active'
      ? 'bg-green-100 text-green-700 hover:bg-green-100'
      : 'bg-amber-100 text-amber-700 hover:bg-amber-100'

  return (
    <div className="mb-6 rounded-[28px] border border-[#ddd5c6] bg-white/92 px-6 py-6 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)] sm:px-8">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              Team Workspace
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
              {currentTeam ? currentTeam.name : 'Set Up Your Team'}
            </h1>
          </div>
          <Select value={selectedLeagueId} onValueChange={onLeagueChange}>
            <SelectTrigger className="h-12 w-full rounded-[18px] border-[#ddd5c6] bg-white px-4 text-base text-slate-800 shadow-sm md:w-56">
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
          <Badge className={`rounded-full px-3 py-1 ${badgeClassName}`}>
            {currentLeague.status.charAt(0).toUpperCase() + currentLeague.status.slice(1)}
          </Badge>
        </div>

        <Button
          asChild
          className="rounded-full bg-[#458bd1] px-5 text-white hover:bg-[#3b7fbe]"
        >
          <Link href={`/dashboard?leagueId=${currentLeague.id}`}>
            <ExternalLink className="mr-2 h-4 w-4" />
            View League Dashboard
          </Link>
        </Button>
      </div>
    </div>
  )
}
