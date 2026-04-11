export interface NotificationSettings {
  scoreUpdates: boolean
  leaderboardChanges: boolean
  draftReminders: boolean
  leagueInvitations: boolean
  weeklySummary: boolean
  tradeAlerts: boolean
  gradeStatusUpdates: boolean
}

export interface UserSettings {
  showProfilePublicly: boolean
  showGpaOnProfile: boolean
  allowLeagueInvitations: boolean
  notifications: NotificationSettings
}

export interface User {
  id: string
  username: string
  email: string
  displayName: string
  avatarUrl?: string
  major: string
  university: string
  year: string
  bio: string
  gpa?: number
  role: 'admin' | 'moderator' | 'participant'
  selectedMode: 'admin' | 'participant'
  enrolledCourses: string[]
  settings: UserSettings
  createdAt: string
}

export interface League {
  id: string
  name: string
  description: string
  visibility: 'public' | 'private' | 'department'
  maxParticipants: number
  currentParticipants: number
  currentTeams?: number
  seasonStart: string
  seasonEnd: string
  teamBudgetCap: number
  maxRosterSize: number
  scoringModel: 'weighted_average' | 'points_based' | 'custom'
  status: 'upcoming' | 'active' | 'completed' | 'locked' | 'archived'
  rank?: number
  courseTags: string[]
  semester: string
  adminId: string
  myRole?: 'admin' | 'member'
  myStatus?: 'active' | 'pending' | 'inactive' | 'blocked' | 'rejected'
  createdAt: string
}

export interface LeagueStats {
  leagueRank: number
  totalPoints: number
  teamValue: number
  leagueProgress: number
}

export interface Team {
  id: string
  name: string
  leagueId: string
  captainId: string
  budget: number
  budgetUsed: number
  rank: number
  totalPoints: number
  status: 'active' | 'inactive'
  createdAt: string
}

export interface TeamPerformance {
  pointsThisWeek: number
  pointsThisMonth: number
  bestPerformer: string
}

export interface Player {
  id: string
  userId: string
  teamId: string
  leagueId: string
  status: 'active' | 'bench' | 'injured' | 'inactive'
  courseLoad: number
  worth: number
  points: number
  lastUpdate: string
  gradeStatus: 'approved' | 'pending' | 'rejected'
  user?: User
}

export interface RosterMember extends Player {
  user: User
}

export interface GradeSubmission {
  id: string
  playerId: string
  courseCode: string
  courseName: string
  assignmentComponent?: string | null
  assignmentWeight?: number | null
  grade: string
  score: number
  evidenceUrl: string
  evidenceName?: string
  status: 'pending' | 'approved' | 'rejected'
  submittedAt: string
  reviewedAt?: string
  reviewedBy?: string
  rejectionReason?: string
  pointsEarned?: number | null
  previousPointsEarned?: number | null
  netWorthAfter?: number | null
  netWorthBefore?: number | null
  previousNetWorth?: number | null
}

export interface DraftOrderEntry {
  order: number
  playerId: string
  playerName: string
  avatarInitials: string
}

export interface LeagueAssignment {
  id: string
  leagueId: string
  name: string
  course: string | null
  component: string
  maxScore: number
  weight: number
  dueDate: string | null
  createdBy: string
  createdAt: string
}

export interface DraftSettings {
  leagueId: string
  status: 'scheduled' | 'in_progress' | 'paused' | 'completed'
  scheduledFor: string
  timePerPick: number
  rounds: number
  currentRound?: number
  currentPick?: number
  draftOrder: DraftOrderEntry[]
}

export interface BonusRule {
  id: string
  name: string
  description: string
  points: number
  multiplier?: number
  isActive: boolean
}

export interface ScoringWeights {
  gradeMultiplier: number
}

export interface AssessmentWeight {
  id: string
  name: string
  component: string
  weight: number
}

export interface PointsPerGrade {
  'A+': number
  A: number
  'A-': number
  'B+': number
  B: number
  'B-': number
  'C+': number
  C: number
  'C-': number
  D: number
  F: number
}

export interface ScoringRules {
  leagueId: string
  weights: ScoringWeights
  pointsPerGrade: PointsPerGrade
  assessmentWeights: AssessmentWeight[]
  bonusRules: BonusRule[]
}

export interface Participant {
  id: string
  leagueId: string
  userId: string
  role: 'admin' | 'member'
  teamRole?: 'captain' | 'member'
  status: 'active' | 'pending' | 'inactive' | 'blocked'
  teamId?: string
  teamName?: string
  joinedAt: string
  user?: User
}

export interface ParticipantInvite {
  id: string
  leagueId: string
  fullName: string
  email: string
  status: 'pending' | 'accepted' | 'rejected' | 'expired'
  sentAt: string
  expiresAt?: string
}

export interface LeagueJoinRequest {
  id: string
  leagueId: string
  requesterId: string
  status: 'pending' | 'approved' | 'rejected'
  note?: string
  createdAt: string
  requester?: User
}

export interface Notification {
  id: string
  userId: string
  type:
    | 'grade_approved'
    | 'grade_rejected'
    | 'grade_submitted'
    | 'rank_changed'
    | 'deadline_reminder'
    | 'trade_accepted'
    | 'achievement_unlocked'
    | 'trade_proposed'
    | 'league_invite'
    | 'league_join_request'
  title: string
  message: string
  isRead: boolean
  createdAt: string
  metadata?: Record<string, unknown>
}

export interface ActivityLogEntry {
  id: string
  leagueId: string
  type: string
  actor: string
  description: string
  details?: string
  createdAt: string
}

export interface Trade {
  id: string
  leagueId: string
  proposerId: string
  receiverId: string
  proposerPlayerId: string
  receiverPlayerId: string
  status: 'pending' | 'accepted' | 'rejected' | 'expired'
  createdAt: string
  expiresAt: string
}

export interface ChartDataPoint {
  name: string
  value: number
  [key: string]: string | number
}

export interface LeagueComparison {
  name: string
  totalPoints: number
  teamValue: number
  consistency: number
}

export interface LeagueFilterState {
  semester: string[]
  courseTags: string[]
  capacity: string[]
  leagueType: string[]
  search: string
}

export interface PendingLeagueInvite {
  id: string
  leagueName: string
  inviteCount: number
}

export interface LeaguesBrowseState {
  isLoading: boolean
  availableCourseTags: string[]
  availableSemesters: string[]
  filters: LeagueFilterState
  leagues: League[]
  pendingInvites: PendingLeagueInvite[]
  setSearch: (search: string) => void
  toggleFilter: (group: Exclude<keyof LeagueFilterState, 'search'>, value: string) => void
  clearFilters: () => void
  requestJoinLeague: (leagueId: string) => Promise<void>
  acceptInvite: (inviteId: string) => Promise<void>
  declineInvite: (inviteId: string) => Promise<void>
  acceptAllInvites: () => void
  declineAllInvites: () => void
}

export interface VerificationQueueItem extends GradeSubmission {
  studentName: string
  course: string
}
