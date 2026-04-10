import { LEAGUES_API } from '@/lib/features/leagues/api'
import { authenticatedJsonFetch } from '@/lib/api/authenticated-fetch'
import { readLeaguesAuthSession } from '@/lib/features/leagues/api'
import type { League } from '@/lib/features/leagues/types'

export type BackendTeamRecord = {
  id: string | number
  name: string
  owner_id?: string | number
  budget_remaining?: number
  is_current_user_team?: boolean
}

export async function getTeamLeagues(): Promise<League[]> {
  const leagues = await LEAGUES_API.getLeagues()
  return leagues.filter((league) => league.myRole === 'member' && league.myStatus === 'active')
}

export async function getLeagueTeams(leagueId: string): Promise<BackendTeamRecord[]> {
  const payload = await authenticatedJsonFetch<{ teams: BackendTeamRecord[] }>(
    `/api/v1/leagues/${leagueId}/teams`,
  )

  return payload.teams ?? []
}

export async function getCurrentUserTeamForLeague(leagueId: string): Promise<BackendTeamRecord | null> {
  const session = readLeaguesAuthSession()
  const currentUserId = session?.user.id

  if (!currentUserId) {
    throw new Error('No authenticated session')
  }

  const teams = await getLeagueTeams(leagueId)
  return (
    teams.find((team) => team.is_current_user_team) ??
    teams.find((team) => String(team.owner_id ?? '') === currentUserId) ??
    null
  )
}

export async function renameCurrentUserTeam(leagueId: string, name: string): Promise<BackendTeamRecord> {
  const team = await getCurrentUserTeamForLeague(leagueId)
  if (!team) {
    throw new Error('No team found for this league yet')
  }

  const payload = await authenticatedJsonFetch<{ team: BackendTeamRecord }>(
    `/api/v1/teams/${team.id}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    },
  )

  return payload.team
}

export async function createCurrentUserTeamForLeague(
  leagueId: string,
  name: string,
): Promise<BackendTeamRecord> {
  const payload = await authenticatedJsonFetch<{ team: BackendTeamRecord }>(
    `/api/v1/leagues/${leagueId}/teams`,
    {
      method: 'POST',
      body: JSON.stringify({ name }),
    },
  )

  return payload.team
}
