import type { ActivityLogEntry, Notification } from '../../types'

export const mockNotifications: Notification[] = [
  { id: 'notif-1', userId: 'user-1', type: 'grade_approved', title: 'Grade Approved', message: "Your CS301 Midterm grade was approved by Prof. Williams. Final score: 92/100. This grade has been added to your team's total points for the Spring League.", isRead: false, createdAt: '2024-03-08T17:57:00' },
  { id: 'notif-2', userId: 'user-1', type: 'grade_rejected', title: 'Grade Rejected', message: 'Your ENG101 Research Essay evidence was rejected. Reason: The uploaded transcript does not match the assignment specified. Please resubmit with the correct documentation.', isRead: false, createdAt: '2024-03-07T11:15:00' },
  { id: 'notif-3', userId: 'user-1', type: 'grade_submitted', title: 'Grade Submitted', message: 'Alex Chen submitted a CS301 Midterm Exam grade for review. Score reported: 88/100. The grade is pending approval from the league moderator.', isRead: true, createdAt: '2024-03-06T09:40:00' },
  { id: 'notif-4', userId: 'user-1', type: 'rank_changed', title: 'Rank Changed', message: 'Your team moved up to Rank #3 in Software Engineering League! You overtook "Code Crushers" after the latest grade submissions. Keep up the momentum!', isRead: true, createdAt: '2024-03-05T18:10:00' },
  { id: 'notif-5', userId: 'user-1', type: 'deadline_reminder', title: 'Deadline Reminder', message: 'STAT200 Quiz 5 deadline is tomorrow at 11:59 PM. Make sure your team member submits their grade evidence before the cutoff to earn league points.', isRead: true, createdAt: '2024-03-05T14:00:00' },
  { id: 'notif-6', userId: 'user-1', type: 'trade_accepted', title: 'Trade Accepted', message: 'Your trade with Algo Aces was accepted! You received David Park (GPA 3.9, CS Major) in exchange for Emily Torres (GPA 3.7, Data Science Major). Your roster has been updated.', isRead: true, createdAt: '2024-03-04T16:30:00' },
  { id: 'notif-7', userId: 'user-1', type: 'achievement_unlocked', title: 'Achievement Unlocked', message: `Congratulations! Your team earned the "Dean's List Streak" achievement for having 3 consecutive A-grade submissions. +50 bonus points added to your league score.`, isRead: true, createdAt: '2024-03-03T10:15:00' },
]

export const mockActivityLog: ActivityLogEntry[] = [
  { id: 'log-1', leagueId: 'league-1', type: 'grade_approved', actor: 'Alex Rivera', description: 'Grade Approved', details: 'CS 300 Midterm M-1', createdAt: '2024-03-08T15:30:00' },
  { id: 'log-2', leagueId: 'league-1', type: 'grade_rejected', actor: 'Admin', description: 'Grade Rejected', details: 'CS 401 Project 1 (Q-1 - Insufficient evidence)', createdAt: '2024-03-08T14:45:00' },
  { id: 'log-3', leagueId: 'league-1', type: 'member_invited', actor: 'System', description: 'Member Invited', details: 'morgan.patel@university.edu was invited to join the league', createdAt: '2024-03-08T12:00:00' },
  { id: 'log-4', leagueId: 'league-1', type: 'scoring_updated', actor: 'Admin', description: 'Scoring Rule Updated', details: 'Exam weight changed from 30% to 35%', createdAt: '2024-03-07T16:20:00' },
  { id: 'log-5', leagueId: 'league-1', type: 'role_changed', actor: 'Admin', description: 'Role Changed', details: 'Jane Doe promoted to Co-Admin', createdAt: '2024-03-07T14:00:00' },
  { id: 'log-6', leagueId: 'league-1', type: 'grade_approved', actor: 'Morgan Patel', description: 'Grade Approved', details: 'STAT 200 Quiz 3 / R-1', createdAt: '2024-03-06T18:30:00' },
  { id: 'log-7', leagueId: 'league-1', type: 'draft_updated', actor: 'Admin', description: 'Draft Settings Updated', details: 'Draft type changed to Snake Draft, time set to 60s', createdAt: '2024-03-06T11:15:00' },
  { id: 'log-8', leagueId: 'league-1', type: 'config_updated', actor: 'Admin', description: 'League Config Updated', details: 'Season end date changed to Dec 15, 2024', createdAt: '2024-03-05T09:00:00' },
  { id: 'log-9', leagueId: 'league-1', type: 'grade_approved', actor: 'Sam Chen', description: 'Grade Approved', details: 'CS 420 Homework 5 / M-1', createdAt: '2024-03-04T20:45:00' },
  { id: 'log-10', leagueId: 'league-1', type: 'member_joined', actor: 'Taylor Kim', description: 'Member Joined', details: 'Accepted the league invitation', createdAt: '2024-03-04T08:30:00' },
]

export const mockPendingInvites = [
  { id: 'invite-1', leagueName: 'Data Science League', inviteCount: 24 },
  { id: 'invite-2', leagueName: 'Quantum Dogs', inviteCount: 18 },
]
