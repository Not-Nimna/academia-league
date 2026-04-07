'use client'

import { useMemo, useState } from 'react'
import { getTeamLeagues } from '@/lib/features/teams/api'
import { DEFAULT_TEAM_TAB } from '@/lib/features/teams/constants'

export function useTeamPageState() {
  const leagues = getTeamLeagues()
  const [selectedLeagueId, setSelectedLeagueId] = useState(leagues[0]?.id ?? '')
  const [activeTab, setActiveTab] = useState(DEFAULT_TEAM_TAB)

  const currentLeague = useMemo(
    () => leagues.find((league) => league.id === selectedLeagueId) ?? leagues[0] ?? null,
    [leagues, selectedLeagueId],
  )

  return {
    activeTab,
    currentLeague,
    leagues,
    selectedLeagueId,
    setActiveTab,
    setSelectedLeagueId,
  }
}
