export type ActivityNotificationType =
  | "grade_approved"
  | "grade_rejected"
  | "grade_submitted"
  | "rank_changed"
  | "deadline_reminder"
  | "trade_accepted"
  | "achievement_unlocked"
  | "trade_proposed"
  | "league_invite";

/** User-facing activity feed item (aligned with draft notification shape). */
export interface ActivityNotification {
  id: string;
  userId: string;
  type: ActivityNotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export type ActivityTypeFilter =
  | "all"
  | "grades"
  | "trades"
  | "rank"
  | "deadlines"
  | "team"
  | "league"
  | "achievements";

export type ActivityStatusFilter = "all" | "unread" | "read";

export interface ActivityFeedFilters {
  searchQuery: string;
  typeFilter: ActivityTypeFilter;
  statusFilter: ActivityStatusFilter;
}
