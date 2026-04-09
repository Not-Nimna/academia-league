'use client'

import { useEffect, useMemo, useState } from 'react'
import { getTeamLeagues } from '@/lib/features/teams/api'
import { DEFAULT_TEAM_TAB } from '@/lib/features/teams/constants'
import type { League } from '@/lib/features/leagues/types'

export function useTeamPageState() {
  const [leagues, setLeagues] = useState<League[]>([])
  const [selectedLeagueId, setSelectedLeagueId] = useState('')
  const [activeTab, setActiveTab] = useState(DEFAULT_TEAM_TAB)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    void getTeamLeagues()
      .then((items) => {
        if (cancelled) return

        setLeagues(items)
        setSelectedLeagueId((current) => current || items[0]?.id || '')
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const currentLeague = useMemo(
    () => leagues.find((league) => league.id === selectedLeagueId) ?? leagues[0] ?? null,
    [leagues, selectedLeagueId],
  )

  return {
    activeTab,
    currentLeague,
    isLoading,
    leagues,
    selectedLeagueId,
    setActiveTab,
    setSelectedLeagueId,
  }
}
