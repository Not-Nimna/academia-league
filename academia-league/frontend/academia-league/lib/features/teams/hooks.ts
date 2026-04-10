'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getCurrentUserTeamForLeague,
  getTeamAnalytics,
  getTeamLeagues,
  type BackendTeamRecord,
} from '@/lib/features/teams/api'
import { DEFAULT_TEAM_TAB } from '@/lib/features/teams/constants'
import type { League } from '@/lib/features/leagues/types'
import type { TeamAnalyticsSnapshot } from '@/lib/features/teams/types'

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

export function useTeamAnalytics(teamId?: string | number | null) {
  const [snapshot, setSnapshot] = useState<TeamAnalyticsSnapshot | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isMountedRef = useRef(false)

  const refreshAnalytics = useCallback(async () => {
    if (!teamId) {
      return
    }

    if (!isMountedRef.current) {
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const nextSnapshot = await getTeamAnalytics(String(teamId))
      if (!isMountedRef.current) {
        return
      }
      setSnapshot(nextSnapshot)
    } catch (err: unknown) {
      if (!isMountedRef.current) {
        return
      }
      setSnapshot(null)
      setError(err instanceof Error ? err.message : 'Failed to load team analytics')
    } finally {
      if (!isMountedRef.current) {
        return
      }
      setIsLoading(false)
    }
  }, [teamId])

  useEffect(() => {
    if (!teamId) {
      return () => {
        isMountedRef.current = false
      }
    }

    isMountedRef.current = true

    void refreshAnalytics()
    const refreshInterval = window.setInterval(() => {
      void refreshAnalytics()
    }, 15000)

    return () => {
      isMountedRef.current = false
      window.clearInterval(refreshInterval)
    }
  }, [refreshAnalytics, teamId])

  return {
    error: teamId ? error : null,
    isLoading: teamId ? isLoading : false,
    snapshot: teamId ? snapshot : null,
  }
}
