export type NotificationType = "grade_approved" | "grade_rejected" | "grade_submitted" | "rank_changed" | "deadline_reminder" | "trade_accepted" | "achievement_unlocked" | "trade_proposed" | "league_invite" | "league_join_request" | "draft_status";

/** Inbox row (aligned with draft notification shape). */
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export type NotificationTypeFilter = "all" | "grades" | "trades" | "rank" | "deadlines" | "team" | "league" | "achievements";

export type NotificationStatusFilter = "all" | "unread" | "read";

export interface NotificationFeedFilters {
  searchQuery: string;
  typeFilter: NotificationTypeFilter;
  statusFilter: NotificationStatusFilter;
}

export type NotificationPreferenceSettings = {
  scoreUpdates: boolean;
  leaderboardChanges: boolean;
  draftReminders: boolean;
  leagueInvitations: boolean;
  weeklySummary: boolean;
};
