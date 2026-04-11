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
import { TeamSetupCard } from './team-setup-card'

export function TeamPage() {
  const {
    activeTab,
    currentLeague,
    currentTeam,
    isLoading,
    isTeamLoading,
    leagues,
    refreshCurrentTeam,
    selectedLeagueId,
    setActiveTab,
    setSelectedLeagueId,
  } = useTeamPageState()

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-[#faf8f4]">
        <div className="flex items-center gap-3 rounded-full border border-[#ddd5c6] bg-white px-5 py-3 shadow-sm">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
          <span className="text-sm text-slate-600">Loading team workspace...</span>
        </div>
      </div>
    )
  }

  if (isTeamLoading) {
    return (
      <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-[#faf8f4]">
        <div className="flex items-center gap-3 rounded-full border border-[#ddd5c6] bg-white px-5 py-3 shadow-sm">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
          <span className="text-sm text-slate-600">Loading team roster...</span>
        </div>
      </div>
    )
  }

  if (!currentLeague) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-[28px] border border-[#ddd5c6] bg-white/92 px-6 py-12 text-center shadow-sm">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              No participant team available
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
              You only get a team workspace for leagues where you are an active member. League owners manage leagues from the admin side and do not get a participant team in that same league.
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (!currentTeam) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <TeamPageHeader
            currentLeague={currentLeague}
            currentTeam={currentTeam}
            leagues={leagues}
            selectedLeagueId={selectedLeagueId}
            onLeagueChange={setSelectedLeagueId}
          />
          <TeamSetupCard league={currentLeague} onCreated={refreshCurrentTeam} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <TeamPageHeader
          currentLeague={currentLeague}
          currentTeam={currentTeam}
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
                <RosterTab
                  key={`${currentLeague.id}:${currentTeam.id}`}
                  leagueId={currentLeague.id}
                  teamId={String(currentTeam.id)}
                  canManage
                  courseTags={currentLeague.courseTags}
                />
              ) : tab.id === 'submissions' ? (
                <GradeSubmissionsTab
                  leagueId={currentLeague.id}
                  teamId={String(currentTeam.id)}
                />
              ) : tab.id === 'analytics' ? (
                <TeamAnalyticsTab teamId={currentTeam.id} />
              ) : (
                <TeamSettingsTab leagueId={currentLeague.id} />
              ),
          }))}
        />
      </div>
    </div>
  )
}
