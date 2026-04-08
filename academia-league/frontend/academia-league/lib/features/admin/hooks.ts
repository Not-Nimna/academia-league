'use client'

import {
  createElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { toast } from 'sonner'

import type {
  ActivityLogEntry,
  DraftSettings,
  League,
  Participant,
  ScoringRules,
  VerificationQueueItem,
} from '@/lib/features/leagues/types'

import { ADMIN_API } from './api'
import type {
  AdminActivityLogState,
  AdminDraftState,
  AdminParticipantsState,
  AdminScoringRulesState,
  AdminVerificationState,
  AdminWorkspaceContextValue,
  AdminWorkspaceProviderProps,
} from './types'

const AdminWorkspaceContext = createContext<AdminWorkspaceContextValue | null>(null)

export function AdminWorkspaceProvider({ children }: AdminWorkspaceProviderProps) {
  const [leagues, setLeagues] = useState<League[]>([])
  const [selectedLeagueId, setSelectedLeagueId] = useState<string>(ADMIN_API.defaultLeagueId)
  const [isLoading, setIsLoading] = useState(true)

  const refreshLeagues = useCallback(async () => {
    setIsLoading(true)

    try {
      const nextLeagues = await ADMIN_API.getLeagues()

      setLeagues(nextLeagues)
      setSelectedLeagueId((current) => {
        if (nextLeagues.some((league) => league.id === current)) {
          return current
        }

        return (
          nextLeagues.find((league) => league.id === ADMIN_API.defaultLeagueId)?.id
          ?? nextLeagues[0]?.id
          ?? ''
        )
      })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load leagues')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refreshLeagues()
  }, [refreshLeagues])

  const selectedLeague = useMemo(
    () => leagues.find((league) => league.id === selectedLeagueId) ?? leagues[0] ?? null,
    [leagues, selectedLeagueId],
  )

  const createLeague = useCallback(async (draft: Partial<League>) => {
    try {
      const nextLeague = await ADMIN_API.createLeague(draft)

      setLeagues((current) => [nextLeague, ...current])
      setSelectedLeagueId(nextLeague.id)

      return nextLeague
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create league')
      return null
    }
  }, [])

  const updateLeague = useCallback(async (leagueId: string, draft: Partial<League>) => {
    try {
      const updatedLeague = await ADMIN_API.updateLeague(leagueId, draft)

      setLeagues((current) =>
        current.map((league) => (league.id === updatedLeague.id ? updatedLeague : league)),
      )

      return updatedLeague
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update league')
      return null
    }
  }, [])

  const replaceLeague = useCallback((updatedLeague: League) => {
    setLeagues((current) =>
      current.map((league) => (league.id === updatedLeague.id ? updatedLeague : league)),
    )
  }, [])

  const removeLeague = useCallback((leagueId: string) => {
    setLeagues((current) => {
      const nextLeagues = current.filter((league) => league.id !== leagueId)

      setSelectedLeagueId((selectedId) => {
        if (selectedId !== leagueId) {
          return selectedId
        }

        return nextLeagues[0]?.id ?? ''
      })

      return nextLeagues
    })
  }, [])

  const value = useMemo<AdminWorkspaceContextValue>(
    () => ({
      isLoading,
      leagues,
      selectedLeagueId,
      selectedLeague,
      selectLeague: setSelectedLeagueId,
      createLeague,
      updateLeague,
      replaceLeague,
      removeLeague,
      refreshLeagues,
    }),
    [
      createLeague,
      isLoading,
      leagues,
      refreshLeagues,
      removeLeague,
      replaceLeague,
      selectedLeagueId,
      selectedLeague,
      updateLeague,
    ],
  )

  return createElement(AdminWorkspaceContext.Provider, { value }, children)
}

export function useAdminWorkspace() {
  const context = useContext(AdminWorkspaceContext)

  if (!context) {
    throw new Error('useAdminWorkspace must be used within an AdminWorkspaceProvider')
  }

  return context
}

export function useAdminParticipants(leagueId?: string): AdminParticipantsState {
  const [participants, setParticipants] = useState<Participant[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!leagueId) return

    let cancelled = false

    void ADMIN_API.getParticipants(leagueId)
      .then((items) => {
        if (!cancelled) {
          setParticipants(items)
        }
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : 'Could not load participants')
        }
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

  return {
    participants,
    isLoading,
    setParticipants,
  }
}

export function useAdminDraftSettings(leagueId?: string): AdminDraftState {
  const [draftSettings, setDraftSettings] = useState<DraftSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshDraftSettings = useCallback(async () => {
    if (!leagueId) return

    setIsLoading(true)

    try {
      const settings = await ADMIN_API.getDraftSettings(leagueId)
      setDraftSettings(settings)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load draft settings')
    } finally {
      setIsLoading(false)
    }
  }, [leagueId])

  useEffect(() => {
    if (!leagueId) return

    void refreshDraftSettings()
  }, [leagueId, refreshDraftSettings])

  return {
    draftSettings,
    isLoading,
    refreshDraftSettings,
  }
}

export function useAdminVerification(leagueId?: string): AdminVerificationState {
  const [queue, setQueue] = useState<VerificationQueueItem[]>([])
  const [history, setHistory] = useState<VerificationQueueItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const refreshVerification = useCallback(async () => {
    if (!leagueId) return

    setIsLoading(true)

    try {
      const [pendingItems, reviewedItems] = await Promise.all([
        ADMIN_API.getVerificationQueue(leagueId),
        ADMIN_API.getVerificationHistory(leagueId),
      ])
      setQueue(pendingItems)
      setHistory(reviewedItems)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load verification queue')
    } finally {
      setIsLoading(false)
    }
  }, [leagueId])

  useEffect(() => {
    if (!leagueId) return

    void refreshVerification()
  }, [leagueId, refreshVerification])

  return {
    queue,
    history,
    isLoading,
    refreshVerification,
  }
}

export function useAdminScoringRules(leagueId?: string): AdminScoringRulesState {
  const [scoringRules, setScoringRules] = useState<ScoringRules | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!leagueId) return

    let cancelled = false

    void ADMIN_API.getScoringRules(leagueId)
      .then((rules) => {
        if (!cancelled) {
          setScoringRules(rules)
        }
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : 'Could not load scoring rules')
        }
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

  return {
    scoringRules,
    isLoading,
    setScoringRules,
  }
}

export function useAdminActivityLog(leagueId?: string): AdminActivityLogState {
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!leagueId) return

    let cancelled = false

    void ADMIN_API.getActivityLog(leagueId)
      .then((entries) => {
        if (!cancelled) {
          setActivityLog(entries)
        }
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : 'Could not load activity log')
        }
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

  return {
    activityLog,
    isLoading,
  }
}
