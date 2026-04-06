import {
  mockActivityLog,
  mockDraftSettings,
  mockLeagues,
  mockParticipants,
  mockPendingVerifications,
  mockReviewHistory,
  mockScoringRules,
} from './data/mock'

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
