import { useMemo } from 'react'

import { mockActivityLog, mockLeagues, mockParticipants } from './data/mock'

export function useLeagueById(leagueId: string) {
  return useMemo(
    () => mockLeagues.find((league) => league.id === leagueId) ?? null,
    [leagueId],
  )
}

export function useLeagueParticipants(leagueId: string) {
  return useMemo(
    () => mockParticipants.filter((participant) => participant.leagueId === leagueId),
    [leagueId],
  )
}

export function useLeagueActivity(leagueId: string) {
  return useMemo(
    () => mockActivityLog.filter((entry) => entry.leagueId === leagueId),
    [leagueId],
  )
}
