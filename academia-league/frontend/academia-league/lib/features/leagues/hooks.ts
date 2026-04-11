import { useEffect, useMemo, useState } from 'react'

import { LEAGUE_CAPACITY_OPTIONS, LEAGUE_TYPE_OPTIONS } from './constants'
import { LEAGUES_API } from './api'
import { mockActivityLog, mockLeagues, mockParticipants } from './data/mock'
import type { LeagueFilterState, LeaguesBrowseState, PendingLeagueInvite } from './types'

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

const DEFAULT_FILTERS: LeagueFilterState = {
  semester: [],
  courseTags: [],
  capacity: [],
  leagueType: [],
  search: '',
}

function matchesCapacityFilter(filters: string[], currentParticipants: number, maxParticipants: number) {
  if (filters.length === 0) {
    return true
  }

  const ratio = maxParticipants === 0 ? 0 : currentParticipants / maxParticipants

  return filters.some((filter) => {
    if (filter === LEAGUE_CAPACITY_OPTIONS[0]) return ratio < 0.5
    if (filter === LEAGUE_CAPACITY_OPTIONS[1]) return ratio >= 0.5 && ratio <= 0.8
    if (filter === LEAGUE_CAPACITY_OPTIONS[2]) return ratio > 0.8
    return false
  })
}

function matchesTypeFilter(filters: string[], visibility: string) {
  if (filters.length === 0) {
    return true
  }

  const optionByVisibility: Record<string, string> = {
    public: LEAGUE_TYPE_OPTIONS[0],
    private: LEAGUE_TYPE_OPTIONS[1],
    department: LEAGUE_TYPE_OPTIONS[2],
  }

  return filters.includes(optionByVisibility[visibility] ?? '')
}

function toggleFilterValue(currentValues: string[], value: string) {
  return currentValues.includes(value)
    ? currentValues.filter((entry) => entry !== value)
    : [...currentValues, value]
}

function isLeagueAlreadyJoined(league: { myStatus?: string | null }) {
  return league.myStatus === 'active'
}

export function useLeaguesBrowseState(): LeaguesBrowseState {
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState<LeagueFilterState>(DEFAULT_FILTERS)
  const [leagues, setLeagues] = useState(mockLeagues)
  const [pendingInvites, setPendingInvites] = useState<PendingLeagueInvite[]>([])

  useEffect(() => {
    let cancelled = false

    async function loadBrowseData() {
      setIsLoading(true)

      try {
        const [nextLeagues, nextInvites] = await Promise.all([
          LEAGUES_API.getLeagues(),
          LEAGUES_API.getPendingLeagueInvites(),
        ])

        if (!cancelled) {
          setLeagues(nextLeagues)
          setPendingInvites(nextInvites)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadBrowseData()

    return () => {
      cancelled = true
    }
  }, [])

  const filteredLeagues = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase()

    return leagues.filter((league) => {
      if (isLeagueAlreadyJoined(league)) {
        return false
      }

      const matchesSearch =
        searchTerm.length === 0 ||
        league.name.toLowerCase().includes(searchTerm) ||
        league.description.toLowerCase().includes(searchTerm) ||
        league.courseTags.some((tag) => tag.toLowerCase().includes(searchTerm)) ||
        league.semester.toLowerCase().includes(searchTerm)

      const matchesSemester =
        filters.semester.length === 0 || filters.semester.includes(league.semester)

      const matchesCourseTags =
        filters.courseTags.length === 0 ||
        filters.courseTags.some((tag) => league.courseTags.includes(tag))

      return (
        matchesSearch &&
        matchesSemester &&
        matchesCourseTags &&
        matchesCapacityFilter(filters.capacity, league.currentParticipants, league.maxParticipants) &&
        matchesTypeFilter(filters.leagueType, league.visibility)
      )
    })
  }, [filters, leagues])

  const availableCourseTags = useMemo(() => {
    const tagSet = new Set<string>()

    for (const league of leagues) {
      if (isLeagueAlreadyJoined(league)) {
        continue
      }

      for (const courseTag of league.courseTags) {
        const normalizedTag = courseTag.trim()
        if (normalizedTag) {
          tagSet.add(normalizedTag)
        }
      }
    }

    return Array.from(tagSet).sort((left, right) => left.localeCompare(right))
  }, [leagues])

  const availableSemesters = useMemo(() => {
    const semesterSet = new Set<string>()

    for (const league of leagues) {
      if (isLeagueAlreadyJoined(league)) {
        continue
      }

      const semester = league.semester.trim()
      if (semester) {
        semesterSet.add(semester)
      }
    }

    return Array.from(semesterSet).sort((left, right) => right.localeCompare(left))
  }, [leagues])

  return {
    isLoading,
    availableCourseTags,
    availableSemesters,
    filters,
    leagues: filteredLeagues,
    pendingInvites,
    setSearch: (search) => setFilters((current) => ({ ...current, search })),
    toggleFilter: (group, value) =>
      setFilters((current) => ({
        ...current,
        [group]: toggleFilterValue(current[group], value),
      })),
    clearFilters: () => setFilters(DEFAULT_FILTERS),
    requestJoinLeague: async (leagueId) => {
      await LEAGUES_API.requestToJoinLeague(leagueId)
      setLeagues((current) =>
        current.map((league) =>
          league.id === leagueId
            ? {
                ...league,
                myStatus: 'pending',
              }
            : league,
        ),
      )
    },
    acceptInvite: async (inviteId) => {
      await LEAGUES_API.acceptPendingLeagueInvite(inviteId)
      setPendingInvites((current) => current.filter((invite) => invite.id !== inviteId))
      const nextLeagues = await LEAGUES_API.getLeagues()
      setLeagues(nextLeagues)
    },
    declineInvite: async (inviteId) => {
      await LEAGUES_API.declinePendingLeagueInvite(inviteId)
      setPendingInvites((current) => current.filter((invite) => invite.id !== inviteId))
      const nextLeagues = await LEAGUES_API.getLeagues()
      setLeagues(nextLeagues)
    },
    acceptAllInvites: () => setPendingInvites([]),
    declineAllInvites: () => setPendingInvites([]),
  }
}
