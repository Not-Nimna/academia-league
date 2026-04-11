import type { ReactNode } from 'react'

import type {
  ActivityLogEntry,
  DraftSettings,
  League,
  Participant,
  ScoringRules,
  VerificationQueueItem,
} from '@/lib/features/leagues/types'

import type { ADMIN_TABS } from './constants'

export type AdminTab = (typeof ADMIN_TABS)[number]

export interface AdminWorkspaceContextValue {
  isLoading: boolean
  leagues: League[]
  selectedLeagueId: string
  selectedLeague: League | null
  hasUnsavedChanges: boolean
  setSelectedLeagueId: (leagueId: string) => void
  selectLeague: (leagueId: string) => void
  setHasUnsavedChanges: (hasUnsavedChanges: boolean) => void
  createLeague: (draft: Partial<League>) => Promise<League | null>
  updateLeague: (leagueId: string, draft: Partial<League>) => Promise<League | null>
  replaceLeague: (league: League) => void
  removeLeague: (leagueId: string) => void
  refreshLeagues: () => Promise<void>
}

export interface AdminWorkspaceProviderProps {
  children: ReactNode
}

export interface AdminParticipantsState {
  participants: Participant[]
  isLoading: boolean
  setParticipants: React.Dispatch<React.SetStateAction<Participant[]>>
}

export interface AdminDraftState {
  draftSettings: DraftSettings | null
  isLoading: boolean
  refreshDraftSettings: () => Promise<void>
}

export interface AdminVerificationState {
  queue: VerificationQueueItem[]
  history: VerificationQueueItem[]
  isLoading: boolean
  refreshVerification: () => Promise<void>
}

export interface AdminScoringRulesState {
  scoringRules: ScoringRules | null
  isLoading: boolean
  setScoringRules: React.Dispatch<React.SetStateAction<ScoringRules | null>>
}

export interface AdminActivityLogState {
  activityLog: ActivityLogEntry[]
  isLoading: boolean
}
