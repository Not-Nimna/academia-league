export type NotificationPreferenceSettings = {
  scoreUpdates: boolean;
  leaderboardChanges: boolean;
  draftReminders: boolean;
  leagueInvitations: boolean;
  weeklySummary: boolean;
};

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferenceSettings = {
  scoreUpdates: true,
  leaderboardChanges: true,
  draftReminders: false,
  leagueInvitations: true,
  weeklySummary: true,
};

export const NOTIFICATION_PREFERENCES_STORAGE_KEY =
  "academia-league-notification-prefs" as const;
