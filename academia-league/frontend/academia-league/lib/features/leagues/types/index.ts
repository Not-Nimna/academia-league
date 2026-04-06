// User types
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
  isAdmin?: boolean
  settings: UserSettings
  createdAt: string
}

export interface UserSettings {
  showProfilePublicly: boolean
  showGpaOnProfile: boolean
  allowLeagueInvitations: boolean
  notifications: NotificationSettings
}

export interface NotificationSettings {
  scoreUpdates: boolean
  leaderboardChanges: boolean
  draftReminders: boolean
  leagueInvitations: boolean
  weeklySummary: boolean
  tradeAlerts: boolean
  gradeStatusUpdates: boolean
}

// League types
export interface League {
  id: string
  name: string
  description: string
  visibility: 'public' | 'private' | 'department'
  maxParticipants: number
  currentParticipants: number
  seasonStart: string
  seasonEnd: string
  teamBudgetCap: number
  scoringModel: 'weighted_average' | 'points_based' | 'custom'
  status: 'upcoming' | 'active' | 'completed'
  rank?: number
  courseTags: string[]
  semester: string
  adminId: string
  createdAt: string
}

export interface LeagueStats {
  leagueRank: number
  totalPoints: number
  teamValue: number
  leagueProgress: number
}

// Team types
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

// Player/Roster types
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

// Grade types
export interface GradeSubmission {
  id: string
  playerId: string
  courseCode: string
  courseName: string
  grade: string
  score: number
  evidenceUrl: string
  status: 'pending' | 'approved' | 'rejected'
  submittedAt: string
  reviewedAt?: string
  reviewedBy?: string
  rejectionReason?: string
}

// Draft types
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

export interface DraftOrderEntry {
  order: number
  playerId: string
  playerName: string
  avatarInitials: string
}

// Trade types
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

// Activity/Notification types
export interface Notification {
  id: string
  userId: string
  type: 'grade_approved' | 'grade_rejected' | 'grade_submitted' | 'rank_changed' | 'deadline_reminder' | 'trade_accepted' | 'achievement_unlocked' | 'trade_proposed' | 'league_invite'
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

// Scoring types
export interface ScoringRules {
  leagueId: string
  weights: ScoringWeights
  pointsPerGrade: PointsPerGrade
  bonusRules: BonusRule[]
}

export interface ScoringWeights {
  exams: number
  assignments: number
  projects: number
  quizzes: number
  participation: number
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

export interface BonusRule {
  id: string
  name: string
  description: string
  points: number
  multiplier?: number
  isActive: boolean
}

// Participant types
export interface Participant {
  id: string
  leagueId: string
  userId: string
  role: 'admin' | 'moderator' | 'member'
  status: 'active' | 'pending' | 'blocked'
  teamId?: string
  teamName?: string
  joinedAt: string
  user?: User
}

// Chart data types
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

// Filter types
export interface LeagueFilters {
  semester: string[]
  courseTags: string[]
  capacity: string[]
  leagueType: string[]
  search: string
}

// Form types
export interface LoginFormData {
  email: string
  password: string
}

export interface ProfileFormData {
  displayName: string
  username: string
  email: string
  major: string
  university: string
  year: string
  bio: string
}
