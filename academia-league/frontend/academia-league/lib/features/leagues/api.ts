import { getPublicApiBaseUrl } from '@/lib/api/public-api-base'
import {
  currentUser,
  mockActivityLog,
  mockDraftSettings,
  mockLeagueJoinRequests,
  mockLeagues,
  mockParticipantInvites,
  mockParticipants,
  mockPendingInvites,
  mockPendingVerifications,
  mockReviewHistory,
  mockScoringRules,
  mockUsers,
} from './data/mock'
import type {
  DraftOrderEntry,
  DraftSettings,
  League,
  LeagueAssignment,
  LeagueJoinRequest,
  Participant,
  ParticipantInvite,
  ScoringRules,
  User,
  VerificationQueueItem,
} from './types'

export const LEAGUES_SESSION_STORAGE_KEY = 'academia_league_standalone_session'
export const LEAGUES_SESSION_UPDATED_EVENT = 'academia-league-session-updated'

function leaguesApiUrl(path: string): string {
  const base = getPublicApiBaseUrl()
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}

function normalizeBoolean(value: unknown, fallback: boolean) {
  return typeof value === 'boolean' ? value : fallback
}

export interface LeaguesAuthSession {
  token?: string
  refreshToken?: string
  mode?: 'participant' | 'admin'
  user: User
}

type JsonRecord = Record<string, unknown>

function normalizeUserRole(role: unknown): User['role'] {
  if (role === 'league_admin' || role === 'admin') {
    return 'admin'
  }

  if (role === 'moderator') {
    return 'moderator'
  }

  return 'participant'
}

function normalizeSelectedMode(
  selectedMode: unknown,
  fallbackRole?: unknown,
): User['selectedMode'] {
  if (selectedMode === 'admin' || selectedMode === 'participant') {
    return selectedMode
  }

  return normalizeUserRole(fallbackRole) === 'admin' ? 'admin' : 'participant'
}

function normalizeDateString(value: unknown, fallback = '') {
  if (typeof value === 'string') {
    return value.slice(0, 10)
  }

  return fallback
}

function normalizeLeagueMultiplier(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 1;
  return Math.min(5, Math.max(0.5, Math.round(parsed * 2) / 2));
}

function normalizeAssessmentWeight(value: unknown) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return 0
  return Math.min(100, Math.max(0, Math.round(parsed)))
}

function deriveSemester(value: unknown) {
  if (typeof value !== 'string' || !value) {
    return 'Season'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Season'
  }

  const month = date.getUTCMonth()
  const year = date.getUTCFullYear()

  if (month <= 3) return `Winter ${year}`
  if (month <= 7) return `Spring ${year}`
  return `Fall ${year}`
}

export function normalizeBackendUser(rawUser: Partial<JsonRecord> | null | undefined): User {
  const rawSettings =
    typeof rawUser?.settings === 'object' && rawUser.settings !== null
      ? (rawUser.settings as Partial<User['settings']>)
      : undefined
  const rawNotifications =
    typeof rawSettings?.notifications === 'object' && rawSettings.notifications !== null
      ? (rawSettings.notifications as Partial<User['settings']['notifications']>)
      : undefined

  const nestedNotificationsEnabled =
    rawNotifications &&
    Object.values(rawNotifications).some((value) => typeof value === 'boolean')
      ? Object.values(rawNotifications).some((value) => value === true)
      : undefined
  const displayName =
    typeof rawUser?.display_name === 'string'
      ? rawUser.display_name
      : typeof rawUser?.displayName === 'string'
        ? rawUser.displayName
        : typeof rawUser?.username === 'string'
          ? rawUser.username
          : typeof rawUser?.email === 'string'
            ? rawUser.email
            : 'League User'

  const notificationsEnabled = normalizeBoolean(
    rawUser?.notifications_enabled ?? rawUser?.notificationsEnabled,
    nestedNotificationsEnabled ?? true,
  )
  const showProfilePublicly =
    typeof rawUser?.profile_private === 'boolean' ||
    typeof rawUser?.profilePrivate === 'boolean'
      ? !normalizeBoolean(rawUser?.profile_private ?? rawUser?.profilePrivate, false)
      : normalizeBoolean(rawSettings?.showProfilePublicly, true)
  const showGpaOnProfile = normalizeBoolean(
    rawUser?.show_gpa_on_profile ??
      rawUser?.showGpaOnProfile ??
      rawSettings?.showGpaOnProfile,
    true,
  )
  const allowLeagueInvitations = normalizeBoolean(
    rawUser?.allow_league_invitations ??
      rawUser?.allowLeagueInvitations ??
      rawSettings?.allowLeagueInvitations,
    true,
  )

  return {
    id: String(rawUser?.id ?? ''),
    username: String(rawUser?.username ?? displayName.toLowerCase().replace(/\s+/g, '_')),
    email: String(rawUser?.email ?? ''),
    displayName,
    avatarUrl:
      typeof rawUser?.avatar_url === 'string'
        ? rawUser.avatar_url
        : typeof rawUser?.avatarUrl === 'string'
          ? rawUser.avatarUrl
          : undefined,
    major: String(rawUser?.major ?? 'Undeclared'),
    university: String(rawUser?.university ?? 'University'),
    year: String(rawUser?.year ?? 'student'),
    bio: String(rawUser?.bio ?? ''),
    gpa:
      typeof rawUser?.gpa === 'number'
        ? rawUser.gpa
        : undefined,
    role: normalizeUserRole(rawUser?.role),
    selectedMode: normalizeSelectedMode(
      rawUser?.selected_mode ?? rawUser?.selectedMode,
      rawUser?.role,
    ),
    enrolledCourses: Array.isArray(rawUser?.courses)
      ? rawUser.courses.map((course) => String(course))
      : Array.isArray(rawUser?.enrolledCourses)
        ? rawUser.enrolledCourses.map((course) => String(course))
        : [],
    settings: {
      showProfilePublicly,
      showGpaOnProfile,
      allowLeagueInvitations,
      notifications: {
        scoreUpdates: normalizeBoolean(
          rawNotifications?.scoreUpdates,
          notificationsEnabled,
        ),
        leaderboardChanges: normalizeBoolean(
          rawNotifications?.leaderboardChanges,
          notificationsEnabled,
        ),
        draftReminders: normalizeBoolean(
          rawNotifications?.draftReminders,
          notificationsEnabled,
        ),
        leagueInvitations: normalizeBoolean(
          rawNotifications?.leagueInvitations,
          notificationsEnabled,
        ),
        weeklySummary: normalizeBoolean(
          rawNotifications?.weeklySummary,
          notificationsEnabled,
        ),
        tradeAlerts: normalizeBoolean(
          rawNotifications?.tradeAlerts,
          notificationsEnabled,
        ),
        gradeStatusUpdates: normalizeBoolean(
          rawNotifications?.gradeStatusUpdates,
          notificationsEnabled,
        ),
      },
    },
    createdAt: normalizeDateString(
      rawUser?.created_at ?? rawUser?.createdAt,
      new Date().toISOString().slice(0, 10),
    ),
  }
}

function mapLeague(rawLeague: Partial<JsonRecord>): League {
  const startDate = normalizeDateString(rawLeague.start_date)
  const endDate = normalizeDateString(rawLeague.end_date, startDate)
  const rawStatus = String(rawLeague.status ?? 'active')
  const status: League['status'] =
    rawStatus === 'locked' || rawStatus === 'archived' || rawStatus === 'completed'
      ? rawStatus
      : rawStatus === 'active'
        ? 'active'
        : 'upcoming'

  const visibility =
    rawLeague.visibility === 'public' ||
    rawLeague.visibility === 'private' ||
    rawLeague.visibility === 'department'
      ? rawLeague.visibility
      : 'private'

  const scoringModel =
    rawLeague.scoring_model === 'points_based' || rawLeague.scoring_model === 'custom'
      ? rawLeague.scoring_model
      : 'weighted_average'

  const memberCount = Number(rawLeague.member_count ?? rawLeague.currentParticipants ?? 0)
  const maxTeams = Number(rawLeague.max_teams ?? rawLeague.maxParticipants ?? 20)
  const maxRosterSize = Number(rawLeague.max_roster_size ?? rawLeague.maxRosterSize ?? 5)
  const teamCount = Number(rawLeague.team_count ?? 0)
  const budgetLimit = Number(rawLeague.budget_limit ?? rawLeague.teamBudgetCap ?? 1000)

  return {
    id: String(rawLeague.id ?? ''),
    name: String(rawLeague.name ?? 'League'),
    description: String(rawLeague.description ?? ''),
    visibility,
    maxParticipants: maxTeams,
    maxRosterSize: Number.isNaN(maxRosterSize) ? 5 : maxRosterSize,
    currentParticipants: Number.isNaN(memberCount) ? 0 : memberCount,
    currentTeams: Number.isNaN(teamCount) ? 0 : teamCount,
    seasonStart: startDate,
    seasonEnd: endDate,
    teamBudgetCap: Number.isNaN(budgetLimit) ? 1000 : budgetLimit,
    scoringModel,
    status,
    courseTags: Array.isArray(rawLeague.courses)
      ? rawLeague.courses.map((course) => String(course))
      : [],
    semester: deriveSemester(rawLeague.start_date),
    adminId: String(rawLeague.admin_id ?? ''),
    myRole:
      rawLeague.my_role === 'admin' || rawLeague.my_role === 'member'
        ? rawLeague.my_role
        : undefined,
    myStatus:
      rawLeague.my_status === 'active' ||
      rawLeague.my_status === 'pending' ||
      rawLeague.my_status === 'inactive' ||
      rawLeague.my_status === 'blocked' ||
      rawLeague.my_status === 'rejected'
        ? rawLeague.my_status
        : undefined,
    createdAt: normalizeDateString(rawLeague.created_at, new Date().toISOString().slice(0, 10)),
  }
}

function mapParticipant(rawParticipant: Partial<JsonRecord>): Participant {
  const user = normalizeBackendUser(rawParticipant)
  const rawStatus = String(rawParticipant.status ?? 'active')

  return {
    id: String(rawParticipant.id ?? rawParticipant.user_id ?? ''),
    leagueId: String(rawParticipant.league_id ?? ''),
    userId: String(rawParticipant.user_id ?? rawParticipant.id ?? ''),
    role: rawParticipant.role === 'admin' ? 'admin' : 'member',
    teamRole:
      rawParticipant.team_role === 'captain' || rawParticipant.team_role === 'member'
        ? rawParticipant.team_role
        : undefined,
    status:
      rawStatus === 'blocked' || rawStatus === 'inactive' || rawStatus === 'pending'
        ? rawStatus
        : 'active',
    teamId:
      rawParticipant.team_id !== undefined && rawParticipant.team_id !== null
        ? String(rawParticipant.team_id)
        : undefined,
    teamName:
      typeof rawParticipant.team_name === 'string' ? rawParticipant.team_name : undefined,
    joinedAt: normalizeDateString(rawParticipant.joined_at, new Date().toISOString().slice(0, 10)),
    user,
  }
}

function mapParticipantInvite(rawInvite: Partial<JsonRecord>): ParticipantInvite {
  return {
    id: String(rawInvite.id ?? ''),
    leagueId: String(rawInvite.league_id ?? ''),
    fullName: String(rawInvite.invited_name ?? rawInvite.display_name ?? rawInvite.email ?? 'Invited participant'),
    email: String(rawInvite.email ?? rawInvite.user_email ?? ''),
    status:
      rawInvite.status === 'accepted' ||
      rawInvite.status === 'rejected' ||
      rawInvite.status === 'expired'
        ? rawInvite.status
        : 'pending',
    sentAt: String(rawInvite.created_at ?? new Date().toISOString()),
    expiresAt: typeof rawInvite.expires_at === 'string' ? rawInvite.expires_at : undefined,
  }
}

function mapJoinRequest(rawRequest: Partial<JsonRecord>): LeagueJoinRequest {
  return {
    id: String(rawRequest.id ?? ''),
    leagueId: String(rawRequest.league_id ?? ''),
    requesterId: String(rawRequest.requester_id ?? ''),
    status:
      rawRequest.status === 'approved' || rawRequest.status === 'rejected'
        ? rawRequest.status
        : 'pending',
    note: typeof rawRequest.note === 'string' ? rawRequest.note : undefined,
    createdAt: String(rawRequest.created_at ?? new Date().toISOString()),
    requester: normalizeBackendUser({
      id: rawRequest.requester_id,
      email: rawRequest.requester_email,
      display_name: rawRequest.requester_name,
      role: 'student',
    }),
  }
}

function draftOrderEntryFromRaw(rawEntry: Partial<JsonRecord>): DraftOrderEntry {
  const playerName = String(rawEntry.owner_name ?? rawEntry.team_name ?? `Pick ${rawEntry.pick_number ?? ''}`)
  const initials = playerName
    .split(' ')
    .map((segment) => segment[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return {
    order: Number(rawEntry.pick_number ?? 0),
    playerId: String(rawEntry.team_id ?? rawEntry.id ?? ''),
    playerName,
    avatarInitials: initials || 'NA',
  }
}

function mapDraftSettings(rawPayload: Partial<JsonRecord>, leagueId: string): DraftSettings | null {
  const draft = rawPayload.draft as Partial<JsonRecord> | undefined
  if (!draft) return null

  const rawStatus = String(draft.status ?? 'pending')
  const status: DraftSettings['status'] =
    rawStatus === 'active'
      ? 'in_progress'
      : rawStatus === 'paused' || rawStatus === 'completed'
        ? rawStatus
        : 'scheduled'

  const order = Array.isArray(rawPayload.order)
    ? rawPayload.order.map((entry) => draftOrderEntryFromRaw(entry as Partial<JsonRecord>))
    : []

  return {
    leagueId,
    status,
    scheduledFor: String(draft.started_at ?? draft.created_at ?? new Date().toISOString()),
    timePerPick: Number(draft.time_per_pick ?? 60),
    rounds: Number(draft.rounds ?? 1),
    currentRound: Number(draft.current_round ?? 1),
    currentPick: Number(draft.current_pick ?? 1),
    draftOrder: order,
  }
}

function mapLeagueAssignment(rawAssignment: Partial<JsonRecord>): LeagueAssignment {
  return {
    id: String(rawAssignment.id ?? ''),
    leagueId: String(rawAssignment.league_id ?? rawAssignment.leagueId ?? ''),
    name: String(rawAssignment.name ?? ''),
    course:
      typeof rawAssignment.course === 'string'
        ? rawAssignment.course
        : typeof rawAssignment.course_tag === 'string'
          ? rawAssignment.course_tag
          : typeof rawAssignment.courseTag === 'string'
            ? rawAssignment.courseTag
            : null,
    component: String(rawAssignment.component ?? ''),
    maxScore: Number(rawAssignment.max_score ?? rawAssignment.maxScore ?? 100),
    weight: Number(rawAssignment.weight ?? 1),
    dueDate:
      typeof rawAssignment.due_date === 'string'
        ? rawAssignment.due_date.slice(0, 10)
        : typeof rawAssignment.dueDate === 'string'
          ? rawAssignment.dueDate.slice(0, 10)
          : null,
    createdBy: String(rawAssignment.created_by ?? rawAssignment.createdBy ?? ''),
    createdAt: String(rawAssignment.created_at ?? rawAssignment.createdAt ?? ''),
  }
}

function mapScoringRules(rawPayload: Partial<JsonRecord>, leagueId: string): ScoringRules | null {
  const pointsPayload = (rawPayload.scoring_rule as Partial<JsonRecord> | undefined)?.points_per_grade
  const pointsPerGrade =
    typeof pointsPayload === 'object' && pointsPayload !== null
      ? (pointsPayload as ScoringRules['pointsPerGrade'])
      : mockScoringRules.pointsPerGrade

  const categories = Array.isArray(rawPayload.categories) ? rawPayload.categories : []
  const multiplierCategory = categories.find((rawCategory) => {
    const category = rawCategory as Partial<JsonRecord>
    return String(category.component ?? '').toLowerCase() === 'league_multiplier'
  }) as Partial<JsonRecord> | undefined
  const assessmentWeights = categories
    .filter((rawCategory) => {
      const category = rawCategory as Partial<JsonRecord>
      return String(category.component ?? '').toLowerCase() !== 'league_multiplier'
    })
    .map((rawCategory, index) => {
      const category = rawCategory as Partial<JsonRecord>
      return {
        id: String(category.id ?? `assessment-${index + 1}`),
        name: String(category.name ?? 'Assessment'),
        component: String(category.component ?? `assessment_${index + 1}`),
        weight: normalizeAssessmentWeight(category.weight ?? 1),
      }
    })

  const weights = {
    gradeMultiplier: normalizeLeagueMultiplier(multiplierCategory?.weight ?? 1),
  }

  const bonusRules = Array.isArray(rawPayload.bonus_rules)
    ? rawPayload.bonus_rules.map((rule) => {
        const rawRule = rule as Partial<JsonRecord>
        const config = (rawRule.config as Partial<JsonRecord> | undefined) ?? {}
        return {
          id: String(rawRule.id ?? ''),
          name: String(rawRule.name ?? 'Bonus rule'),
          description: String(config.description ?? rawRule.rule_type ?? ''),
          points: Number(config.points ?? 0),
          multiplier:
            typeof config.multiplier === 'number'
              ? config.multiplier
              : undefined,
          isActive: rawRule.active !== false,
        }
      })
    : []

  return {
    leagueId,
    weights,
    pointsPerGrade,
    assessmentWeights,
    bonusRules,
  }
}

function parseEvidenceName(evidenceUrl: string, fallback?: string) {
  if (!evidenceUrl) {
    return fallback ?? ''
  }

  try {
    const parsedUrl = new URL(evidenceUrl, 'http://localhost')
    const lastSegment = parsedUrl.pathname.split('/').filter(Boolean).pop() ?? ''
    if (!lastSegment) {
      return fallback ?? 'View Evidence'
    }

    const decoded = decodeURIComponent(lastSegment)
    const cleaned = decoded.replace(/^\d+-\d+-/, '')
    return cleaned || fallback || 'View Evidence'
  } catch {
    const lastSegment = evidenceUrl.split('/').filter(Boolean).pop() ?? ''
    const cleaned = decodeURIComponent(lastSegment).replace(/^\d+-\d+-/, '')
    return cleaned || fallback || 'View Evidence'
  }
}

function mapSubmission(rawSubmission: Partial<JsonRecord>): VerificationQueueItem {
  const courseCode =
    typeof rawSubmission.course_code === 'string'
      ? rawSubmission.course_code
      : typeof rawSubmission.courseCode === 'string'
        ? rawSubmission.courseCode
        : 'Course'
  const courseName =
    typeof rawSubmission.course_name === 'string'
      ? rawSubmission.course_name
      : typeof rawSubmission.courseName === 'string'
        ? rawSubmission.courseName
        : 'Assessment'

  return {
    id: String(rawSubmission.id ?? ''),
    playerId: String(rawSubmission.player_id ?? rawSubmission.playerId ?? ''),
    studentName:
      typeof rawSubmission.student_name === 'string'
        ? rawSubmission.student_name
        : typeof rawSubmission.studentName === 'string'
          ? rawSubmission.studentName
          : 'Participant',
    courseCode,
    courseName,
    course: `${courseCode} - ${courseName}`,
    grade:
      typeof rawSubmission.derived_grade === 'string'
        ? rawSubmission.derived_grade
        : typeof rawSubmission.grade === 'string'
          ? rawSubmission.grade
          : 'Pending',
    score: Number(rawSubmission.raw_score ?? rawSubmission.score ?? 0),
    evidenceUrl:
      typeof rawSubmission.evidence_url === 'string'
        ? rawSubmission.evidence_url
        : typeof rawSubmission.evidenceUrl === 'string'
          ? rawSubmission.evidenceUrl
          : '',
    evidenceName:
      typeof rawSubmission.evidence_name === 'string'
        ? rawSubmission.evidence_name
        : typeof rawSubmission.evidenceName === 'string'
          ? rawSubmission.evidenceName
          : parseEvidenceName(
              typeof rawSubmission.evidence_url === 'string'
                ? rawSubmission.evidence_url
                : typeof rawSubmission.evidenceUrl === 'string'
                  ? rawSubmission.evidenceUrl
                  : ''
            ),
    status:
      rawSubmission.status === 'approved' || rawSubmission.status === 'rejected'
        ? rawSubmission.status
        : 'pending',
    submittedAt: String(rawSubmission.submitted_at ?? rawSubmission.submittedAt ?? new Date().toISOString()),
    reviewedAt:
      typeof rawSubmission.reviewed_at === 'string'
        ? rawSubmission.reviewed_at
        : typeof rawSubmission.reviewedAt === 'string'
          ? rawSubmission.reviewedAt
          : undefined,
    reviewedBy:
      typeof rawSubmission.reviewer_name === 'string'
        ? rawSubmission.reviewer_name
        : typeof rawSubmission.reviewedBy === 'string'
          ? rawSubmission.reviewedBy
          : undefined,
    rejectionReason:
      typeof rawSubmission.review_note === 'string'
        ? rawSubmission.review_note
        : typeof rawSubmission.rejectionReason === 'string'
          ? rawSubmission.rejectionReason
          : undefined,
  }
}

function getApiHeaders(initHeaders?: HeadersInit) {
  const session = readLeaguesAuthSession()
  const headers = new Headers(initHeaders)

  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (session?.token) {
    headers.set('Authorization', `Bearer ${session.token}`)
  }

  return headers
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const request = () =>
    fetch(leaguesApiUrl(path), {
      ...init,
      cache: init?.cache ?? 'no-store',
      headers: getApiHeaders(init?.headers),
    })

  const session = readLeaguesAuthSession()
  let response = await request()

  if (response.status === 401 && session?.refreshToken) {
    const refreshResponse = await fetch(leaguesApiUrl('/api/v1/auth/refresh'), {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken: session.refreshToken }),
    })

    const refreshText = await refreshResponse.text()
    let refreshPayload: { token?: string; refreshToken?: string; user?: Partial<JsonRecord> } = {}
    try {
      refreshPayload = refreshText ? (JSON.parse(refreshText) as typeof refreshPayload) : {}
    } catch {
      throw new Error('Request failed (401): unable to refresh session')
    }

    if (!refreshResponse.ok || !refreshPayload.token || !refreshPayload.user) {
      throw new Error('Request failed (401): session expired. Please sign in again.')
    }

    const refreshedUser = normalizeBackendUser(refreshPayload.user)
    persistLeaguesSession({
      token: refreshPayload.token,
      refreshToken: refreshPayload.refreshToken,
      mode: refreshedUser.selectedMode,
      user: refreshedUser,
    })

    response = await request()
  }

  const text = await response.text()
  let payload: T & { error?: string }
  try {
    payload = text
      ? (JSON.parse(text) as T & { error?: string })
      : ({} as T & { error?: string })
  } catch {
    throw new Error(
      `Request failed (${response.status}): server returned non-JSON. Is the API running?`,
    )
  }

  if (!response.ok) {
    throw new Error(payload.error || `Request failed with status ${response.status}`)
  }

  return payload
}

export function readLeaguesAuthSession(): LeaguesAuthSession | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const saved = window.localStorage.getItem(LEAGUES_SESSION_STORAGE_KEY)
    if (!saved) return null

    const parsed = JSON.parse(saved) as Partial<LeaguesAuthSession & User>
    if (parsed && typeof parsed === 'object' && parsed.user) {
      const user = normalizeBackendUser(parsed.user as unknown as Partial<JsonRecord>)
      const mode =
        parsed.mode === 'admin' || parsed.mode === 'participant'
          ? parsed.mode
          : user.selectedMode

      return {
        token: parsed.token,
        refreshToken: parsed.refreshToken,
        mode,
        user,
      }
    }

    const user = normalizeBackendUser(parsed as unknown as Partial<JsonRecord>)
    return {
      mode: user.selectedMode,
      user,
    }
  } catch {
    window.localStorage.removeItem(LEAGUES_SESSION_STORAGE_KEY)
    return null
  }
}

export function readLeaguesSession() {
  return readLeaguesAuthSession()?.user ?? null
}

export function persistLeaguesSession(session: User | LeaguesAuthSession | null) {
  if (typeof window === 'undefined') {
    return
  }

  if (!session) {
    window.localStorage.removeItem(LEAGUES_SESSION_STORAGE_KEY)
    window.dispatchEvent(new Event(LEAGUES_SESSION_UPDATED_EVENT))
    return
  }

  if ('user' in session) {
    window.localStorage.setItem(
      LEAGUES_SESSION_STORAGE_KEY,
      JSON.stringify({
        ...session,
        mode: session.mode ?? session.user.selectedMode,
      }),
    )
    window.dispatchEvent(new Event(LEAGUES_SESSION_UPDATED_EVENT))
    return
  }

  window.localStorage.setItem(
    LEAGUES_SESSION_STORAGE_KEY,
    JSON.stringify({ mode: session.selectedMode, user: session }),
  )
  window.dispatchEvent(new Event(LEAGUES_SESSION_UPDATED_EVENT))
}

export function persistLeaguesMode(mode: 'participant' | 'admin') {
  if (typeof window === 'undefined') {
    return
  }

  const session = readLeaguesAuthSession()
  if (!session) {
    return
  }

  window.localStorage.setItem(
    LEAGUES_SESSION_STORAGE_KEY,
    JSON.stringify({
      ...session,
      mode,
      user: {
        ...session.user,
        selectedMode: mode,
      },
    }),
  )
  window.dispatchEvent(new Event(LEAGUES_SESSION_UPDATED_EVENT))
}

export function clearLeaguesSession() {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(LEAGUES_SESSION_STORAGE_KEY)
  window.dispatchEvent(new Event(LEAGUES_SESSION_UPDATED_EVENT))
}

export function getDemoLeagueUser(
  mode: 'participant' | 'admin' | 'admin-existing' = 'participant',
) {
  if (mode === 'admin') {
    return mockUsers.find((candidate) => candidate.id === 'admin-demo') ?? currentUser
  }

  if (mode === 'admin-existing') {
    return mockUsers.find((candidate) => candidate.id === 'admin-existing-demo') ?? currentUser
  }

  return currentUser
}

export const LEAGUES_API = {
  async getCurrentBackendUser(token: string) {
    const response = await fetch(leaguesApiUrl('/api/v1/auth/me'), {
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const text = await response.text()
    let payload: { user?: Partial<JsonRecord>; error?: string }
    try {
      payload = (text ? JSON.parse(text) : {}) as {
        user?: Partial<JsonRecord>
        error?: string
      }
    } catch {
      throw new Error('Could not load current user: server returned non-JSON')
    }
    if (!response.ok || !payload.user) {
      throw new Error(payload.error || 'Could not load current user')
    }

    return normalizeBackendUser(payload.user)
  },

  async getLeagues() {
    const session = readLeaguesAuthSession()
    try {
      const payload = await apiFetch<{ leagues: Partial<JsonRecord>[] }>('/api/v1/leagues')
      const isAdmin = session?.mode === 'admin'

      return payload.leagues
        .filter((league) => !isAdmin || league.my_role === 'admin')
        .map((league) => mapLeague(league))
    } catch (error) {
      if (session?.token) {
        throw error
      }

      if (session?.mode === 'admin') {
        return mockLeagues.filter((league) => league.adminId === session.user.id)
      }
      return mockLeagues
    }
  },

  async getLeagueById(leagueId: string) {
    try {
      const payload = await apiFetch<{ league: Partial<JsonRecord> }>(`/api/v1/leagues/${leagueId}`)
      return mapLeague(payload.league)
    } catch {
      return mockLeagues.find((league) => league.id === leagueId) ?? null
    }
  },

  async getPendingLeagueInvites() {
    try {
      const payload = await apiFetch<{ invitations: Partial<JsonRecord>[] }>('/api/v1/leagues/invitations')
      return payload.invitations.map((invite) => ({
        id: String(invite.id ?? ''),
        leagueName: String(invite.league_name ?? 'League'),
        inviteCount: Number(invite.member_count ?? 0),
      }))
    } catch {
      return mockPendingInvites
    }
  },

  async acceptPendingLeagueInvite(inviteId: string) {
    return apiFetch<{ message: string }>(`/api/v1/leagues/invitations/${inviteId}/accept`, {
      method: 'POST',
      body: JSON.stringify({}),
    })
  },

  async declinePendingLeagueInvite(inviteId: string) {
    return apiFetch<{ message: string }>(`/api/v1/leagues/invitations/${inviteId}/decline`, {
      method: 'POST',
      body: JSON.stringify({}),
    })
  },

  async createLeague(input: Partial<League>) {
    const payload = await apiFetch<{ league: Partial<JsonRecord> }>('/api/v1/leagues', {
      method: 'POST',
      body: JSON.stringify({
        name: input.name,
        description: input.description,
        max_teams: input.maxParticipants,
        max_roster_size: input.maxRosterSize,
        budget_limit: input.teamBudgetCap,
        start_date: input.seasonStart,
        end_date: input.seasonEnd,
        courses: input.courseTags,
        visibility: input.visibility,
        scoring_model: input.scoringModel,
      }),
    })

    return mapLeague(payload.league)
  },

  async updateLeague(leagueId: string, input: Partial<League>) {
    const payload = await apiFetch<{ league: Partial<JsonRecord> }>(`/api/v1/leagues/${leagueId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: input.name,
        description: input.description,
        max_teams: input.maxParticipants,
        max_roster_size: input.maxRosterSize,
        budget_limit: input.teamBudgetCap,
        start_date: input.seasonStart,
        end_date: input.seasonEnd,
        courses: input.courseTags,
        visibility: input.visibility,
        scoring_model: input.scoringModel,
      }),
    })

    return mapLeague(payload.league)
  },

  async getParticipants(leagueId: string) {
    try {
      const payload = await apiFetch<{ participants: Partial<JsonRecord>[] }>(
        `/api/v1/leagues/${leagueId}/participants`,
      )
      return payload.participants.map((participant) => mapParticipant(participant))
    } catch {
      return mockParticipants.filter((participant) => participant.leagueId === leagueId)
    }
  },

  async getParticipantInvites(leagueId: string) {
    try {
      const payload = await apiFetch<{ invitations: Partial<JsonRecord>[] }>(
        `/api/v1/leagues/${leagueId}/participants/invitations`,
      )
      return payload.invitations.map((invite) => mapParticipantInvite(invite))
    } catch {
      return mockParticipantInvites.filter((invite) => invite.leagueId === leagueId)
    }
  },

  async inviteParticipant(leagueId: string, input: { fullName: string; email: string }) {
    const payload = await apiFetch<{ invitation: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/participants/invite`,
      {
        method: 'POST',
        body: JSON.stringify({
          email: input.email,
        }),
      },
    )
    return mapParticipantInvite({
      ...payload.invitation,
      invited_name: input.fullName,
    })
  },

  async removeParticipant(leagueId: string, participantId: string) {
    await apiFetch<{ message: string }>(
      `/api/v1/leagues/${leagueId}/participants/${participantId}`,
      {
        method: 'DELETE',
        body: JSON.stringify({}),
      },
    )
  },

  async updateParticipantRole(
    leagueId: string,
    participantId: string,
    role: NonNullable<Participant['teamRole']>,
  ) {
    const payload = await apiFetch<{ participant: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/participants/${participantId}/role`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      },
    )
    return mapParticipant(payload.participant)
  },

  async updateParticipantLeagueRole(
    leagueId: string,
    participantId: string,
    role: Participant['role'],
  ) {
    const payload = await apiFetch<{ participant: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/participants/${participantId}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      },
    )
    return mapParticipant(payload.participant)
  },

  async getLeagueTeams(leagueId: string) {
    const payload = await apiFetch<{ teams: Partial<JsonRecord>[] }>(
      `/api/v1/leagues/${leagueId}/teams`,
    )

    return payload.teams.map((team) => ({
      id: String(team.id ?? ''),
      name: String(team.name ?? 'Team'),
      leagueId: String(team.league_id ?? leagueId),
      captainId: String(team.owner_id ?? ''),
      budget: Number(team.budget_limit ?? 0),
      budgetUsed: 0,
      rank: Number(team.rank ?? 0),
      totalPoints: Number(team.total_points ?? 0),
      status: 'active' as const,
      createdAt: normalizeDateString(team.created_at, new Date().toISOString().slice(0, 10)),
    }))
  },

  async updateParticipantStatus(
    leagueId: string,
    participantId: string,
    status: Participant['status'],
  ) {
    const payload = await apiFetch<{ participant: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/participants/${participantId}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
    )
    return mapParticipant(payload.participant)
  },

  async updateParticipantTeam(
    leagueId: string,
    participantId: string,
    teamId: string | null,
  ) {
    const payload = await apiFetch<{ participant: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/participants/${participantId}/team`,
      {
        method: 'PATCH',
        body: JSON.stringify({ team_id: teamId }),
      },
    )
    return mapParticipant(payload.participant)
  },

  async resendParticipantInvite(leagueId: string, inviteId: string) {
    try {
      const payload = await apiFetch<{ invitation: Partial<JsonRecord> }>(
        `/api/v1/leagues/${leagueId}/participants/invitations/${inviteId}/resend`,
        {
          method: 'POST',
          body: JSON.stringify({}),
        },
      )
      return mapParticipantInvite(payload.invitation)
    } catch {
      const invite = mockParticipantInvites.find((candidate) => candidate.id === inviteId)
      if (!invite) throw new Error('Invitation not found')
      return { ...invite, sentAt: new Date().toISOString() }
    }
  },

  async getLeagueJoinRequests(leagueId: string) {
    try {
      const payload = await apiFetch<{ join_requests: Partial<JsonRecord>[] }>(
        `/api/v1/leagues/${leagueId}/join-requests`,
      )
      return payload.join_requests.map((request) => mapJoinRequest(request))
    } catch {
      return mockLeagueJoinRequests.filter((request) => request.leagueId === leagueId)
    }
  },

  async approveLeagueJoinRequest(leagueId: string, requestId: string) {
    const payload = await apiFetch<{ join_request: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/join-requests/${requestId}/approve`,
      {
        method: 'POST',
        body: JSON.stringify({}),
      },
    )
    return mapJoinRequest(payload.join_request)
  },

  async rejectLeagueJoinRequest(leagueId: string, requestId: string) {
    const payload = await apiFetch<{ join_request: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/join-requests/${requestId}/reject`,
      {
        method: 'POST',
        body: JSON.stringify({}),
      },
    )
    return mapJoinRequest(payload.join_request)
  },

  async requestToJoinLeague(leagueId: string, note?: string) {
    const payload = await apiFetch<{ join_request: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/join-requests`,
      {
        method: 'POST',
        body: JSON.stringify({ note }),
      },
    )

    return mapJoinRequest(payload.join_request)
  },

  async getDraftSettings(leagueId: string) {
    try {
      const payload = await apiFetch<Partial<JsonRecord>>(`/api/v1/leagues/${leagueId}/draft`)
      return mapDraftSettings(payload, leagueId)
    } catch {
      return mockDraftSettings.leagueId === leagueId ? mockDraftSettings : null
    }
  },

  async getLeagueAssignments(leagueId: string): Promise<LeagueAssignment[]> {
    const payload = await apiFetch<{ assignments: Partial<JsonRecord>[] }>(
      `/api/v1/leagues/${leagueId}/assignments`,
    )
    return (payload.assignments ?? []).map((assignment) => mapLeagueAssignment(assignment))
  },

  async createLeagueAssignment(
    leagueId: string,
    input: {
      name: string
      course?: string | null
      component: string
      maxScore: number
      weight: number
      dueDate?: string | null
    },
  ): Promise<LeagueAssignment> {
    const payload = await apiFetch<{ assignment: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/assignments`,
      {
        method: 'POST',
        body: JSON.stringify({
          name: input.name,
          course: input.course,
          component: input.component,
          maxScore: input.maxScore,
          weight: input.weight,
          dueDate: input.dueDate,
        }),
      },
    )

    return mapLeagueAssignment(payload.assignment)
  },

  async deleteLeagueAssignment(leagueId: string, assignmentId: string) {
    return apiFetch<{ message: string }>(
      `/api/v1/leagues/${leagueId}/assignments/${assignmentId}`,
      {
        method: 'DELETE',
        body: JSON.stringify({}),
      },
    )
  },

  async updateDraftSettings(
    leagueId: string,
    input: { timePerPick?: number; rounds?: number; snakeDraft?: boolean },
  ) {
    const payload = await apiFetch<{ draft: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/draft/settings`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          time_per_pick: input.timePerPick,
          rounds: input.rounds,
          snake_draft: input.snakeDraft,
        }),
      },
    )
    return payload.draft
  },

  async startDraft(leagueId: string) {
    return apiFetch(`/api/v1/leagues/${leagueId}/draft/start`, {
      method: 'POST',
      body: JSON.stringify({}),
    })
  },

  async pauseDraft(leagueId: string) {
    return apiFetch(`/api/v1/leagues/${leagueId}/draft/pause`, {
      method: 'POST',
      body: JSON.stringify({}),
    })
  },

  async lockDraft(leagueId: string) {
    return apiFetch(`/api/v1/leagues/${leagueId}/draft/lock`, {
      method: 'POST',
      body: JSON.stringify({}),
    })
  },

  async resetDraft(leagueId: string) {
    return apiFetch(`/api/v1/leagues/${leagueId}/draft/reset`, {
      method: 'POST',
      body: JSON.stringify({}),
    })
  },

  async randomizeDraftOrder(leagueId: string) {
    return apiFetch(`/api/v1/leagues/${leagueId}/draft/randomize-order`, {
      method: 'POST',
      body: JSON.stringify({}),
    })
  },

  async getScoringRules(leagueId: string) {
    try {
      const payload = await apiFetch<Partial<JsonRecord>>(
        `/api/v1/leagues/${leagueId}/scoring-rules`,
      )
      return mapScoringRules(payload, leagueId)
    } catch {
      return mockScoringRules.leagueId === leagueId ? mockScoringRules : null
    }
  },

  async saveScoringRules(leagueId: string, scoringRules: ScoringRules) {
    const categories = [
      {
        name: 'League Grade Multiplier',
        component: 'league_multiplier',
        weight: normalizeLeagueMultiplier(scoringRules.weights.gradeMultiplier),
      },
      ...scoringRules.assessmentWeights.map((assessment) => ({
        name: assessment.name,
        component: assessment.component,
        weight: normalizeAssessmentWeight(assessment.weight),
      })),
    ]

    const payload = await apiFetch<Partial<JsonRecord>>(
      `/api/v1/leagues/${leagueId}/scoring-rules`,
      {
        method: 'PUT',
        body: JSON.stringify({
          points_per_grade: scoringRules.pointsPerGrade,
          categories,
          bonus_rules: [],
        }),
      },
    )

    return mapScoringRules(payload, leagueId)
  },

  async getVerificationQueue(leagueId: string) {
    try {
      const payload = await apiFetch<{ submissions: Partial<JsonRecord>[] }>(
        `/api/v1/leagues/${leagueId}/submissions?status=pending`,
      )
      return payload.submissions.map((submission) => mapSubmission(submission))
    } catch {
      return mockPendingVerifications
    }
  },

  async getVerificationHistory(leagueId: string) {
    try {
      const payload = await apiFetch<{ submissions: Partial<JsonRecord>[] }>(
        `/api/v1/leagues/${leagueId}/submissions?status=reviewed`,
      )
      return payload.submissions.map((submission) => mapSubmission(submission))
    } catch {
      return mockReviewHistory.map((submission) => ({
        ...submission,
        course: `${submission.courseCode} - ${submission.courseName}`,
      }))
    }
  },

  async approveSubmission(leagueId: string, submissionId: string, note?: string) {
    const payload = await apiFetch<{ submission: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/submissions/${submissionId}/approve`,
      {
        method: 'POST',
        body: JSON.stringify({ note }),
      },
    )

    return mapSubmission(payload.submission)
  },

  async rejectSubmission(leagueId: string, submissionId: string, note?: string) {
    const payload = await apiFetch<{ submission: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/submissions/${submissionId}/reject`,
      {
        method: 'POST',
        body: JSON.stringify({ note }),
      },
    )

    return mapSubmission(payload.submission)
  },

  async getActivityLog(leagueId: string) {
    try {
      const payload = await apiFetch<{ activity?: Partial<JsonRecord>[] }>(
        `/api/v1/leagues/${leagueId}/activity`,
      )
      return (payload.activity ?? []).map((entry) => ({
        id: String(entry.id ?? ''),
        leagueId: String(entry.league_id ?? leagueId),
        type: String(entry.activity_type ?? entry.type ?? 'activity'),
        actor: String(entry.actor_name ?? entry.actor ?? 'System'),
        description: String(entry.description ?? ''),
        details: typeof entry.details === 'string' ? entry.details : undefined,
        createdAt: String(entry.created_at ?? new Date().toISOString()),
      }))
    } catch {
      return mockActivityLog.filter((entry) => entry.leagueId === leagueId)
    }
  },

  async lockLeague(leagueId: string) {
    const payload = await apiFetch<{ league: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/lock`,
      {
        method: 'POST',
        body: JSON.stringify({}),
      },
    )
    return mapLeague(payload.league)
  },

  async archiveLeague(leagueId: string) {
    const payload = await apiFetch<{ league: Partial<JsonRecord> }>(
      `/api/v1/leagues/${leagueId}/archive`,
      {
        method: 'POST',
        body: JSON.stringify({}),
      },
    )
    return mapLeague(payload.league)
  },

  async resetLeague(leagueId: string) {
    return apiFetch<{ message: string }>(`/api/v1/leagues/${leagueId}/reset`, {
      method: 'POST',
      body: JSON.stringify({}),
    })
  },

  async deleteLeague(leagueId: string) {
    return apiFetch<{ message: string }>(`/api/v1/leagues/${leagueId}/permanent`, {
      method: 'DELETE',
      body: JSON.stringify({}),
    })
  },

  async exportLeague(leagueId: string) {
    return apiFetch<JsonRecord>(`/api/v1/leagues/${leagueId}/export`)
  },
}
