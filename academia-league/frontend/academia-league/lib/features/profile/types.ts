export type ProfileTabId = "personal" | "account" | "courses" | "privacy";

export type ProfileTabDefinition = {
  id: ProfileTabId;
  label: string;
  shortLabel: string;
};

export type ProfileFormData = {
  displayName: string;
  username: string;
  email: string;
  major: string;
  university: string;
  year: string;
  bio: string;
};

export type NotificationSettings = {
  scoreUpdates: boolean;
  leaderboardChanges: boolean;
  draftReminders: boolean;
  leagueInvitations: boolean;
  weeklySummary: boolean;
};

export type PrivacySettings = {
  showProfilePublicly: boolean;
  showGpaOnProfile: boolean;
  allowLeagueInvitations: boolean;
};

export type UserNotificationSettings = NotificationSettings;

export type ProfileUserSettings = PrivacySettings & {
  notifications: UserNotificationSettings;
};

export type ProfileUser = ProfileFormData & {
  avatarUrl?: string;
  courses: string[];
  settings: ProfileUserSettings;
};
