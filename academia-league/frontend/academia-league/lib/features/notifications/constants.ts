import type {
  NotificationPreferenceSettings,
  NotificationType,
  NotificationTypeFilter,
  NotificationStatusFilter,
} from "@/lib/features/notifications/types";

type NotificationMappedTypeFilter = Exclude<NotificationTypeFilter, "all">;

export const NOTIFICATIONS_FEATURE_KEY = "notifications" as const;
export const NOTIFICATIONS_ROUTES = {
  inbox: "/notifications",
  profile: "/profile",
} as const;

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferenceSettings = {
  scoreUpdates: true,
  leaderboardChanges: true,
  draftReminders: false,
  leagueInvitations: true,
  weeklySummary: true,
};

export const NOTIFICATION_PREFERENCES_STORAGE_KEY =
  "academia-league-notification-prefs" as const;

export const NOTIFICATION_TYPE_MAP = {
  grades: ["grade_approved", "grade_rejected", "grade_submitted"],
  trades: ["trade_accepted", "trade_proposed"],
  rank: ["rank_changed"],
  deadlines: ["deadline_reminder"],
  team: [],
  league: ["league_invite", "league_join_request", "draft_status"],
  achievements: ["achievement_unlocked"],
} as const satisfies Record<
  NotificationMappedTypeFilter,
  readonly NotificationType[]
>;

export const NOTIFICATION_TYPE_FILTERS: ReadonlyArray<{
  value: NotificationTypeFilter;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "grades", label: "Grades" },
  { value: "trades", label: "Trades" },
  { value: "rank", label: "Rank" },
  { value: "deadlines", label: "Deadlines" },
  { value: "team", label: "Team" },
  { value: "league", label: "League" },
  { value: "achievements", label: "Achievements" },
];

export const NOTIFICATION_STATUS_FILTERS: ReadonlyArray<{
  value: NotificationStatusFilter;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
];
