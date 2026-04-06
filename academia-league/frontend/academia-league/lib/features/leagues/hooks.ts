'use client'

import { useMemo, useState } from 'react'
import type { League } from './types/index'
import { filterLeagues, getLeagues, getPendingLeagueInvites } from './api'

function toggleValue(current: string[], value: string) {
  return current.includes(value)
    ? current.filter((entry) => entry !== value)
    : [...current, value]
}

export function useLeaguesPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLeague, setSelectedLeague] = useState<League | null>(null)
  const [showJoinDialog, setShowJoinDialog] = useState(false)
  const [selectedSemesters, setSelectedSemesters] = useState<string[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [selectedCapacity, setSelectedCapacity] = useState<string[]>([])
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])

  const leagues = getLeagues()
  const pendingInvites = getPendingLeagueInvites()

  const filteredLeagues = useMemo(() => {
    return filterLeagues({
      leagues,
      searchQuery,
      selectedSemesters,
      selectedTags,
      selectedCapacity,
      selectedTypes,
    })
  }, [
    leagues,
    searchQuery,
    selectedSemesters,
    selectedTags,
    selectedCapacity,
    selectedTypes,
  ])

  const handleLeagueClick = (league: League) => {
    setSelectedLeague(league)
    setShowJoinDialog(true)
  }

  const hasActiveFilters =
    searchQuery.length > 0 ||
    selectedSemesters.length > 0 ||
    selectedTags.length > 0 ||
    selectedCapacity.length > 0 ||
    selectedTypes.length > 0

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedSemesters([])
    setSelectedTags([])
    setSelectedCapacity([])
    setSelectedTypes([])
  }

  return {
    filteredLeagues,
    pendingInvites,
    hasActiveFilters,
    searchQuery,
    selectedLeague,
    selectedSemesters,
    selectedTags,
    selectedCapacity,
    selectedTypes,
    showJoinDialog,
    setSearchQuery,
    setShowJoinDialog,
    clearFilters,
    handleLeagueClick,
    toggleSemester: (semester: string) =>
      setSelectedSemesters((current) => toggleValue(current, semester)),
    toggleTag: (tag: string) =>
      setSelectedTags((current) => toggleValue(current, tag)),
    toggleCapacity: (capacity: string) =>
      setSelectedCapacity((current) => toggleValue(current, capacity)),
    toggleType: (type: string) =>
      setSelectedTypes((current) => toggleValue(current, type)),
  }
}
