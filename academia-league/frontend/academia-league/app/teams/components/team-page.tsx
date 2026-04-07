'use client'

import { TEAM_PAGE_TABS } from '@/lib/features/teams/constants'
import { useTeamPageState } from '@/lib/features/teams/hooks'
import type { TeamTabId } from '@/lib/features/teams/types'
import { GradeSubmissionsTab } from './grade-submissions-tab'
import { RosterTab } from './roster-tab'
import { TeamAnalyticsTab } from './team-analytics-tab'
import { TeamPageHeader } from './team-page-header'
import { TeamPageTabs } from './team-page-tabs'
import { TeamSettingsTab } from './team-settings-tab'

export function TeamPage() {
  const {
    activeTab,
    currentLeague,
    leagues,
    selectedLeagueId,
    setActiveTab,
    setSelectedLeagueId,
  } = useTeamPageState()

  if (!currentLeague) {
    return null
  }

  return (
    <div className="p-6">
      <TeamPageHeader
        currentLeague={currentLeague}
        leagues={leagues}
        selectedLeagueId={selectedLeagueId}
        onLeagueChange={setSelectedLeagueId}
      />

      <TeamPageTabs
        activeTab={activeTab}
        onTabChange={(value) => setActiveTab(value as TeamTabId)}
        tabs={TEAM_PAGE_TABS.map((tab) => ({
          value: tab.id,
          label: tab.label,
          content:
            tab.id === 'roster' ? (
              <RosterTab />
            ) : tab.id === 'submissions' ? (
              <GradeSubmissionsTab />
            ) : tab.id === 'analytics' ? (
              <TeamAnalyticsTab />
            ) : (
              <TeamSettingsTab />
            ),
        }))}
      />
    </div>
  )
}
