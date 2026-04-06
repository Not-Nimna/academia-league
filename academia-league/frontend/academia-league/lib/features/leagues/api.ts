import {
  currentUser,
  mockActivityLog,
  mockDraftSettings,
  mockLeagues,
  mockParticipants,
  mockPendingVerifications,
  mockReviewHistory,
  mockScoringRules,
  mockUsers,
} from './data/mock'
import type { User } from './types'

export const LEAGUES_SESSION_STORAGE_KEY = 'academia_league_standalone_session'

export function readLeaguesSession() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const saved = window.localStorage.getItem(LEAGUES_SESSION_STORAGE_KEY)
    return saved ? (JSON.parse(saved) as User) : null
  } catch {
    window.localStorage.removeItem(LEAGUES_SESSION_STORAGE_KEY)
    return null
  }
}

export function persistLeaguesSession(user: User | null) {
  if (typeof window === 'undefined') {
    return
  }

  if (user) {
    window.localStorage.setItem(LEAGUES_SESSION_STORAGE_KEY, JSON.stringify(user))
  } else {
    window.localStorage.removeItem(LEAGUES_SESSION_STORAGE_KEY)
  }
}

export function getDemoLeagueUser(mode: 'participant' | 'admin' = 'participant') {
  return mode === 'admin'
    ? mockUsers.find((candidate) => candidate.role === 'admin') ?? currentUser
    : currentUser
}

export const LEAGUES_API = {
  async getLeagues() {
    return Promise.resolve(mockLeagues)
  },
  async getLeagueById(leagueId: string) {
    return Promise.resolve(mockLeagues.find((league) => league.id === leagueId) ?? null)
  },
  async getParticipants(leagueId: string) {
    return Promise.resolve(mockParticipants.filter((participant) => participant.leagueId === leagueId))
  },
  async getDraftSettings(leagueId: string) {
    return Promise.resolve(
      mockDraftSettings.leagueId === leagueId ? mockDraftSettings : null,
    )
  },
  async getScoringRules(leagueId: string) {
    return Promise.resolve(mockScoringRules.leagueId === leagueId ? mockScoringRules : null)
  },
  async getVerificationQueue() {
    return Promise.resolve(mockPendingVerifications)
  },
  async getVerificationHistory() {
    return Promise.resolve(mockReviewHistory)
  },
  async getActivityLog(leagueId: string) {
    return Promise.resolve(mockActivityLog.filter((entry) => entry.leagueId === leagueId))
  },
}
