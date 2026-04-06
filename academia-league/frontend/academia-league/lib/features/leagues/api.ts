import { mockLeagues, mockPendingInvites } from './data/mock'
import { LEAGUE_TYPE_LABELS } from './constants'
import type { FilterLeaguesParams } from './types'

export function getLeagues() {
  return mockLeagues
}

export function getPendingLeagueInvites() {
  return mockPendingInvites
}

function matchesCapacityFilter(
  percentFull: number,
  selectedCapacity: string[],
) {
  if (selectedCapacity.length === 0) {
    return true
  }

  return selectedCapacity.some((capacity) => {
    if (capacity === '< 50% Full') {
      return percentFull < 50
    }

    if (capacity === '50-80% Full') {
      return percentFull >= 50 && percentFull <= 80
    }

    if (capacity === '> 80% Full') {
      return percentFull > 80
    }

    return false
  })
}

export function filterLeagues({
  leagues,
  searchQuery,
  selectedSemesters,
  selectedTags,
  selectedCapacity,
  selectedTypes,
}: FilterLeaguesParams) {
  const normalizedSearch = searchQuery.trim().toLowerCase()

  return leagues.filter((league) => {
    const percentFull =
      (league.currentParticipants / league.maxParticipants) * 100
    const leagueTypeLabel = LEAGUE_TYPE_LABELS[league.visibility]

    if (
      normalizedSearch &&
      ![
        league.name,
        league.description,
        league.semester,
        ...league.courseTags,
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalizedSearch)
    ) {
      return false
    }

    if (
      selectedSemesters.length > 0 &&
      !selectedSemesters.includes(league.semester)
    ) {
      return false
    }

    if (
      selectedTags.length > 0 &&
      !selectedTags.some((tag) => league.courseTags.includes(tag))
    ) {
      return false
    }

    if (!matchesCapacityFilter(percentFull, selectedCapacity)) {
      return false
    }

    if (
      selectedTypes.length > 0 &&
      !selectedTypes.includes(leagueTypeLabel)
    ) {
      return false
    }

    return true
  })
}
