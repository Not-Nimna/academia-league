'use client'

import { useMemo, useState } from 'react'

import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { useAdminActivityLog, useAdminWorkspace } from '@/lib/features/admin/hooks'
import { ActivityFilters } from './components/activity-filters'
import { ActivityTimelineCard } from './components/activity-timeline-card'

export default function ActivityLogPage() {
  const { selectedLeague } = useAdminWorkspace()
  const { activityLog } = useAdminActivityLog(selectedLeague?.id)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')

  const filteredLog = useMemo(() => {
    return activityLog.filter((entry) => {
      const normalizedSearch = searchQuery.trim().toLowerCase()

      const matchesSearch = normalizedSearch
        ? `${entry.description} ${entry.details ?? ''} ${entry.actor}`
            .toLowerCase()
            .includes(normalizedSearch)
        : true

      const matchesType = typeFilter === 'all' || entry.type === typeFilter

      return matchesSearch && matchesType
    })
  }, [activityLog, searchQuery, typeFilter])

  if (!selectedLeague) {
    return (
      <Card className="rounded-[24px] border-[#e4ddd2] bg-white py-0">
        <CardContent className="px-7 py-8 text-lg text-slate-500">
          Create or select a league to view activity.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <ActivityFilters
        searchQuery={searchQuery}
        typeFilter={typeFilter}
        onSearchChange={setSearchQuery}
        onTypeFilterChange={setTypeFilter}
      />

      <ActivityTimelineCard entries={filteredLog} totalEntries={activityLog.length} />
    </div>
  )
}
