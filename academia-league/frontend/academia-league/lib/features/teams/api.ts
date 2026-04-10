import { LEAGUES_API } from '@/lib/features/leagues/api'
import { authenticatedJsonFetch } from '@/lib/api/authenticated-fetch'
import { readLeaguesAuthSession } from '@/lib/features/leagues/api'
import type { League } from '@/lib/features/leagues/types'
import type { TeamAnalyticsSnapshot } from '@/lib/features/teams/types'

export type BackendTeamRecord = {
  id: string | number
  name: string
  owner_id?: string | number
  owner_name?: string
  rank?: number | string
  total_points?: number | string
  budget_remaining?: number
  player_count?: number | string
  is_current_user_team?: boolean
}

type BackendTeamAnalyticsResponse = {
  worth_trend?: Array<{
    week?: string
    value?: number | string
  }>
  top_performers?: {
    top?: {
      name?: string
      points?: number | string
    } | null
    bottom?: {
      name?: string
      points?: number | string
    } | null
  }
  points_by_course?: Array<{
    course?: string
    points?: number | string
    color?: string
  }>
  upcoming_deadlines?: Array<{
    id?: string | number
    name?: string
    code?: string
    status?: string
    due_date?: string
    dueDate?: string
  }>
}

function toNumber(value: unknown, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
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

export async function getTeamById(teamId: string): Promise<BackendTeamRecord | null> {
  const payload = await authenticatedJsonFetch<{ team: BackendTeamRecord }>(
    `/api/v1/teams/${teamId}`,
  )

  return payload.team ?? null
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

export async function getTeamAnalytics(teamId: string): Promise<TeamAnalyticsSnapshot> {
  const payload = await authenticatedJsonFetch<BackendTeamAnalyticsResponse>(
    `/api/v1/teams/${teamId}/analytics`,
  )

  return {
    worthTrend: (payload.worth_trend ?? []).map((entry, index) => ({
      week: String(entry.week ?? `Week ${index + 1}`),
      value: toNumber(entry.value),
    })),
    topPerformers: {
      top: payload.top_performers?.top
        ? {
            name: String(payload.top_performers.top.name ?? 'Unknown player'),
            points: toNumber(payload.top_performers.top.points),
          }
        : null,
      bottom: payload.top_performers?.bottom
        ? {
            name: String(payload.top_performers.bottom.name ?? 'Unknown player'),
            points: toNumber(payload.top_performers.bottom.points),
          }
        : null,
    },
    pointsByCourse: (payload.points_by_course ?? []).map((entry, index) => ({
      course: String(entry.course ?? 'Course'),
      points: toNumber(entry.points),
      color: String(entry.color ?? ['#2563eb', '#dc2626', '#059669', '#7c3aed', '#ea580c', '#0891b2'][index % 6]),
    })),
    upcomingDeadlines: (payload.upcoming_deadlines ?? []).map((entry, index) => ({
      id: String(entry.id ?? `deadline-${index}`),
      name: String(entry.name ?? 'Upcoming assignment'),
      code: String(entry.code ?? 'Course'),
      dueDate: String(entry.dueDate ?? entry.due_date ?? ''),
      status: String(entry.status ?? 'Reminder'),
    })),
  }
}
