import type {
  GradeSubmission,
  RosterMember,
  Team,
  TeamPerformance,
} from '../../types'
import { mockUsers } from './users'

export const mockTeams: Team[] = [
  { id: 'team-1', name: 'Code Crusaders', leagueId: 'league-1', captainId: 'user-1', budget: 5000, budgetUsed: 3850, rank: 3, totalPoints: 1842, status: 'active', createdAt: '2024-09-01' },
  { id: 'team-2', name: 'Algo Aces', leagueId: 'league-1', captainId: 'user-2', budget: 5000, budgetUsed: 4200, rank: 1, totalPoints: 2105, status: 'active', createdAt: '2024-09-01' },
  { id: 'team-3', name: 'Binary Buffs', leagueId: 'league-1', captainId: 'user-3', budget: 5000, budgetUsed: 3600, rank: 2, totalPoints: 1945, status: 'active', createdAt: '2024-09-01' },
  { id: 'team-4', name: 'Debug Dynasty', leagueId: 'league-1', captainId: 'user-4', budget: 5000, budgetUsed: 3200, rank: 4, totalPoints: 1790, status: 'active', createdAt: '2024-09-01' },
  { id: 'team-5', name: 'Stack Overflow', leagueId: 'league-1', captainId: 'user-5', budget: 5000, budgetUsed: 2900, rank: 5, totalPoints: 1720, status: 'active', createdAt: '2024-09-01' },
]

export const mockTeamPerformance: TeamPerformance = {
  pointsThisWeek: 127,
  pointsThisMonth: 483,
  bestPerformer: 'Alex Chen',
}

export const mockRoster: RosterMember[] = [
  { id: 'player-1', userId: 'user-3', teamId: 'team-1', leagueId: 'league-1', status: 'active', courseLoad: 3, worth: 620, points: 312, lastUpdate: '2024-02-24', gradeStatus: 'approved', user: mockUsers.find((user) => user.id === 'user-3')! },
  { id: 'player-2', userId: 'user-9', teamId: 'team-1', leagueId: 'league-1', status: 'active', courseLoad: 4, worth: 580, points: 298, lastUpdate: '2024-02-23', gradeStatus: 'pending', user: mockUsers.find((user) => user.id === 'user-9')! },
  { id: 'player-3', userId: 'user-10', teamId: 'team-1', leagueId: 'league-1', status: 'active', courseLoad: 4, worth: 560, points: 287, lastUpdate: '2024-02-26', gradeStatus: 'approved', user: mockUsers.find((user) => user.id === 'user-10')! },
  { id: 'player-4', userId: 'user-5', teamId: 'team-1', leagueId: 'league-1', status: 'active', courseLoad: 3, worth: 540, points: 275, lastUpdate: '2024-02-27', gradeStatus: 'approved', user: mockUsers.find((user) => user.id === 'user-5')! },
  { id: 'player-5', userId: 'user-6', teamId: 'team-1', leagueId: 'league-1', status: 'bench', courseLoad: 3, worth: 510, points: 265, lastUpdate: '2024-02-22', gradeStatus: 'pending', user: { ...mockUsers.find((user) => user.id === 'user-6')!, displayName: 'Carlos Ruiz', username: 'carlos_ruiz', email: 'carlos.ruiz@edu.com' } },
  { id: 'player-6', userId: 'user-7', teamId: 'team-1', leagueId: 'league-1', status: 'active', courseLoad: 2, worth: 490, points: 241, lastUpdate: '2024-02-25', gradeStatus: 'approved', user: { ...mockUsers.find((user) => user.id === 'user-7')!, displayName: 'Diana Kim', username: 'diana_kim', email: 'diana.kim@edu.com' } },
  { id: 'player-7', userId: 'user-8', teamId: 'team-1', leagueId: 'league-1', status: 'active', courseLoad: 3, worth: 470, points: 228, lastUpdate: '2024-02-28', gradeStatus: 'rejected', user: { ...mockUsers.find((user) => user.id === 'user-8')!, displayName: 'Ethan Brooks', username: 'ethan_brooks', email: 'ethan.brooks@edu.com' } },
  { id: 'player-8', userId: 'user-4', teamId: 'team-1', leagueId: 'league-1', status: 'inactive', courseLoad: 2, worth: 420, points: 211, lastUpdate: '2024-02-17', gradeStatus: 'approved', user: { ...mockUsers.find((user) => user.id === 'user-4')!, displayName: 'George Tanaka', username: 'george_tanaka', email: 'george.tanaka@edu.com' } },
]

export const mockGradeSubmissions: GradeSubmission[] = [
  { id: 'grade-1', playerId: 'player-1', courseCode: 'CS301', courseName: 'Midterm Exam', grade: 'A-', score: 92, evidenceUrl: 'cs301-midterm-transcript.pdf', status: 'approved', submittedAt: '2024-02-19', reviewedAt: '2024-02-20', reviewedBy: 'admin' },
  { id: 'grade-2', playerId: 'player-1', courseCode: 'STAT200', courseName: 'Quiz Quiz 4', grade: '92%', score: 92, evidenceUrl: 'stat200-quiz4.pdf', status: 'pending', submittedAt: '2024-02-25' },
  { id: 'grade-3', playerId: 'player-1', courseCode: 'ENG101', courseName: 'Essay: Research Essay #2', grade: 'B+', score: 87, evidenceUrl: 'eng101-essay2.pdf', status: 'rejected', submittedAt: '2024-02-21', reviewedAt: '2024-02-22', reviewedBy: 'admin', rejectionReason: 'The uploaded transcript does not match the assignment specified. Please resubmit with the correct documentation.' },
]

export const mockTeamWorthTrend = [
  { week: 'Week 1', change: 120 },
  { week: 'Week 2', change: 85 },
  { week: 'Week 3', change: -40 },
  { week: 'Week 4', change: 210 },
  { week: 'Week 5', change: 95 },
]

export const mockPointsByCourse = [
  { course: 'CS301', points: 453, color: '#2563eb' },
  { course: 'STAT200', points: 356, color: '#dc2626' },
  { course: 'CS410', points: 302, color: '#059669' },
  { course: 'ENG101', points: 243, color: '#7c3aed' },
  { course: 'MATH310', points: 196, color: '#ea580c' },
  { course: 'MATH250', points: 178, color: '#0891b2' },
]

export const mockUpcomingDeadlines = [
  { id: 1, course: 'STAT200', name: 'Quiz 5', code: 'STAT200', date: '2026-03-02', status: 'Reminder!' },
  { id: 2, course: 'CS301', name: 'Project Phase 2', code: 'CS301', date: '2026-03-04', status: 'Reminder!' },
  { id: 3, course: 'ENG101', name: 'Final Essay', code: 'ENG101', date: '2026-03-08', status: 'Reminder!' },
  { id: 4, course: 'MATH250', name: 'Midterm', code: 'MATH250', date: '2026-03-12', status: 'Reminder!' },
]

export const mockTopPerformers = [
  { name: 'Alex Chen', points: 312, trend: 'up' },
  { name: 'George Tanaka', points: 211, trend: 'down' },
]

export const mockTop5Teams = [
  { rank: 1, name: 'Algo Aces', points: 2105 },
  { rank: 2, name: 'Binary Buffs', points: 1945 },
  { rank: 3, name: 'Code Crusaders', points: 1842 },
  { rank: 4, name: 'Debug Dynasty', points: 1790 },
  { rank: 5, name: 'Stack Overflow', points: 1720 },
]

export const mockFindPlayers = [
  { id: 'fp-1', name: 'Marcus Johnson', major: 'CS', gpa: 3.8, worth: 650 },
  { id: 'fp-2', name: 'Sarah Williams', major: 'Data Science', gpa: 3.9, worth: 720 },
  { id: 'fp-3', name: 'David Park', major: 'CS', gpa: 3.7, worth: 580 },
]
