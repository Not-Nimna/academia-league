import type { TeamTabDefinition } from '@/lib/features/teams/types'

export const TEAMS_FEATURE_KEY = "teams" as const;
export const TEAMS_ROUTES = {
  list: "/teams",
  playerDetail: (userId: string) => `/teams/players/${userId}`,
} as const;

export const TEAM_PAGE_TABS: TeamTabDefinition[] = [
  { id: 'roster', label: 'Roster' },
  { id: 'submissions', label: 'Grade Submissions' },
  { id: 'analytics', label: 'Team Analytics' },
  { id: 'settings', label: 'Team Settings' },
]

export const DEFAULT_TEAM_TAB = TEAM_PAGE_TABS[0].id
