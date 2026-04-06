import type { League } from './types/index'

export interface PendingLeagueInvite {
  id: string
  leagueName: string
  inviteCount: number
}

export interface LeagueFilterState {
  selectedSemesters: string[]
  selectedTags: string[]
  selectedCapacity: string[]
  selectedTypes: string[]
  searchQuery: string
}

export interface FilterLeaguesParams extends LeagueFilterState {
  leagues: League[]
}

export interface LeagueFiltersProps {
  selectedSemesters: string[]
  selectedTags: string[]
  selectedCapacity: string[]
  selectedTypes: string[]
  onSemesterChange: (semester: string) => void
  onTagChange: (tag: string) => void
  onCapacityChange: (capacity: string) => void
  onTypeChange: (type: string) => void
}

export interface LeagueCardProps {
  league: League
  onClick?: () => void
}
