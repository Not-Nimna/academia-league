'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { getCurrentUserTeamForLeague, getTeamLeagues, type BackendTeamRecord } from '@/lib/features/teams/api'
import { DEFAULT_TEAM_TAB } from '@/lib/features/teams/constants'
import type { League } from '@/lib/features/leagues/types'

export function useTeamPageState() {
  const [leagues, setLeagues] = useState<League[]>([])
  const [selectedLeagueId, setSelectedLeagueId] = useState('')
  const [activeTab, setActiveTab] = useState(DEFAULT_TEAM_TAB)
  const [isLoading, setIsLoading] = useState(true)
  const [currentTeam, setCurrentTeam] = useState<BackendTeamRecord | null>(null)
  const [isTeamLoading, setIsTeamLoading] = useState(false)
  const [preferredLeagueId] = useState(() => {
    if (typeof window === 'undefined') {
      return ''
    }

    const params = new URLSearchParams(window.location.search)
    return params.get('leagueId') || ''
  })

  useEffect(() => {
    let cancelled = false

    void getTeamLeagues()
      .then((items) => {
        if (cancelled) return

        setLeagues(items)
        setSelectedLeagueId((current) => {
          if (current) return current
          if (preferredLeagueId && items.some((item) => item.id === preferredLeagueId)) {
            return preferredLeagueId
          }
          return items[0]?.id || ''
        })
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [preferredLeagueId])

  const currentLeague = useMemo(
    () => leagues.find((league) => league.id === selectedLeagueId) ?? leagues[0] ?? null,
    [leagues, selectedLeagueId],
  )

  const refreshCurrentTeam = useCallback(async () => {
    if (!selectedLeagueId) {
      setCurrentTeam(null)
      return null
    }

    setIsTeamLoading(true)
    try {
      const team = await getCurrentUserTeamForLeague(selectedLeagueId)
      setCurrentTeam(team)
      return team
    } finally {
      setIsTeamLoading(false)
    }
  }, [selectedLeagueId])

  useEffect(() => {
    void refreshCurrentTeam()
  }, [refreshCurrentTeam])

  return {
    activeTab,
    currentLeague,
    currentTeam,
    isLoading,
    isTeamLoading,
    leagues,
    refreshCurrentTeam,
    selectedLeagueId,
    setActiveTab,
    setSelectedLeagueId,
  }
}
