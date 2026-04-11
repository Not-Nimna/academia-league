import { LEAGUES_API } from '@/lib/features/leagues/api'
import { DEFAULT_LEAGUE_ID } from '@/lib/features/leagues/constants'
import type { League, Participant } from '@/lib/features/leagues/types'

function normalizeLeagueDraft(draft: Partial<League>): Partial<League> {
  return {
    ...draft,
    name: String(draft.name ?? '').trim(),
    description: String(draft.description ?? ''),
    visibility:
      draft.visibility === 'public' ||
      draft.visibility === 'department' ||
      draft.visibility === 'private'
        ? draft.visibility
        : 'private',
    maxParticipants: Number(draft.maxParticipants ?? 20),
    teamBudgetCap: Number(draft.teamBudgetCap ?? 1000),
    scoringModel:
      draft.scoringModel === 'points_based' || draft.scoringModel === 'custom'
        ? draft.scoringModel
        : 'weighted_average',
    maxRosterSize: Number(draft.maxRosterSize ?? 5),
    seasonStart: draft.seasonStart ? String(draft.seasonStart) : '',
    seasonEnd: draft.seasonEnd ? String(draft.seasonEnd) : '',
    courseTags: Array.isArray(draft.courseTags)
      ? draft.courseTags.map((course) => String(course)).filter(Boolean)
      : undefined,
  }
}

export const ADMIN_API = {
  defaultLeagueId: DEFAULT_LEAGUE_ID,
  getLeagues: () => LEAGUES_API.getLeagues(),
  createLeague: (draft: Partial<League>) => LEAGUES_API.createLeague(normalizeLeagueDraft(draft)),
  updateLeague: (leagueId: string, draft: Partial<League>) =>
    LEAGUES_API.updateLeague(leagueId, normalizeLeagueDraft(draft)),
  getParticipants: (leagueId: string) => LEAGUES_API.getParticipants(leagueId),
  getParticipantInvites: (leagueId: string) => LEAGUES_API.getParticipantInvites(leagueId),
  getLeagueJoinRequests: (leagueId: string) => LEAGUES_API.getLeagueJoinRequests(leagueId),
  approveLeagueJoinRequest: (leagueId: string, requestId: string) =>
    LEAGUES_API.approveLeagueJoinRequest(leagueId, requestId),
  rejectLeagueJoinRequest: (leagueId: string, requestId: string) =>
    LEAGUES_API.rejectLeagueJoinRequest(leagueId, requestId),
  removeParticipant: (leagueId: string, participantId: string) =>
    LEAGUES_API.removeParticipant(leagueId, participantId),
  updateParticipantRole: (
    leagueId: string,
    participantId: string,
    role: Participant['role'],
  ) => LEAGUES_API.updateParticipantLeagueRole(leagueId, participantId, role),
  updateParticipantStatus: (
    leagueId: string,
    participantId: string,
    status: Participant['status'],
  ) => LEAGUES_API.updateParticipantStatus(leagueId, participantId, status),
  updateParticipantTeam: (
    leagueId: string,
    participantId: string,
    teamId: string | null,
  ) => LEAGUES_API.updateParticipantTeam(leagueId, participantId, teamId),
  resendParticipantInvite: (leagueId: string, inviteId: string) =>
    LEAGUES_API.resendParticipantInvite(leagueId, inviteId),
  inviteParticipant: (leagueId: string, input: { fullName: string; email: string }) =>
    LEAGUES_API.inviteParticipant(leagueId, input),
  getDraftSettings: (leagueId: string) => LEAGUES_API.getDraftSettings(leagueId),
  getLeagueAssignments: (leagueId: string) => LEAGUES_API.getLeagueAssignments(leagueId),
  createLeagueAssignment: (
    leagueId: string,
    input: {
      name: string
      course?: string | null
      component: string
      maxScore: number
      weight: number
      dueDate?: string | null
    },
  ) => LEAGUES_API.createLeagueAssignment(leagueId, input),
  deleteLeagueAssignment: (leagueId: string, assignmentId: string) =>
    LEAGUES_API.deleteLeagueAssignment(leagueId, assignmentId),
  updateDraftSettings: (
    leagueId: string,
    input: {
      timePerPick: number
      rounds: number
      snakeDraft: boolean
    },
  ) => LEAGUES_API.updateDraftSettings(leagueId, input),
  startDraft: (leagueId: string) => LEAGUES_API.startDraft(leagueId),
  pauseDraft: (leagueId: string) => LEAGUES_API.pauseDraft(leagueId),
  lockDraft: (leagueId: string) => LEAGUES_API.lockDraft(leagueId),
  resetDraft: (leagueId: string) => LEAGUES_API.resetDraft(leagueId),
  randomizeDraftOrder: (leagueId: string) => LEAGUES_API.randomizeDraftOrder(leagueId),
  getVerificationQueue: (leagueId: string) => LEAGUES_API.getVerificationQueue(leagueId),
  getVerificationHistory: (leagueId: string) => LEAGUES_API.getVerificationHistory(leagueId),
  approveSubmission: (leagueId: string, submissionId: string, note?: string) =>
    LEAGUES_API.approveSubmission(leagueId, submissionId, note),
  rejectSubmission: (leagueId: string, submissionId: string, note?: string) =>
    LEAGUES_API.rejectSubmission(leagueId, submissionId, note),
  getScoringRules: (leagueId: string) => LEAGUES_API.getScoringRules(leagueId),
  saveScoringRules: (leagueId: string, rules: Parameters<typeof LEAGUES_API.saveScoringRules>[1]) =>
    LEAGUES_API.saveScoringRules(leagueId, rules),
  getActivityLog: (leagueId: string) => LEAGUES_API.getActivityLog(leagueId),
  lockLeague: (leagueId: string) => LEAGUES_API.lockLeague(leagueId),
  archiveLeague: (leagueId: string) => LEAGUES_API.archiveLeague(leagueId),
  resetLeague: (leagueId: string) => LEAGUES_API.resetLeague(leagueId),
  deleteLeague: (leagueId: string) => LEAGUES_API.deleteLeague(leagueId),
  exportLeague: (leagueId: string) => LEAGUES_API.exportLeague(leagueId),
}
