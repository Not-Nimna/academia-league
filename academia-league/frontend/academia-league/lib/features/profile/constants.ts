export const PROFILE_FEATURE_KEY = "profile" as const;
export const PROFILE_UNSAVED_CHANGES_EVENT =
  "academia-league-profile-unsaved-changes" as const;
export const PROFILE_ROUTES = {
  settings: "/profile",
  detail: (userId: string) => `/profile/${userId}`,
} as const;

import type { NotificationSettings, PrivacySettings, ProfileFormData, ProfileTabDefinition } from "@/lib/features/profile/types";

export const PROFILE_TABS: readonly ProfileTabDefinition[] = [
  { id: "personal", label: "Personal", shortLabel: "Personal" },
  { id: "account", label: "Account", shortLabel: "Account" },
  { id: "courses", label: "Courses", shortLabel: "Courses" },
  { id: "privacy", label: "Privacy", shortLabel: "Privacy" },
];

export const UNIVERSITY_OPTIONS = ["State University", "Tech Institute", "City College"] as const;

export const YEAR_OPTIONS = ["Freshman", "Sophomore", "Junior", "Senior", "Graduate", "Faculty"] as const;

export const DEFAULT_PROFILE_FORM: ProfileFormData = {
  displayName: "Alex Morgan",
  username: "alexm",
  email: "alex@example.com",
  major: "Computer Science",
  university: UNIVERSITY_OPTIONS[0],
  year: YEAR_OPTIONS[2],
  bio: "Competitive student, stats nerd, and league strategist.",
};

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  scoreUpdates: true,
  leaderboardChanges: true,
  draftReminders: false,
  leagueInvitations: true,
  weeklySummary: true,
};

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  showProfilePublicly: true,
  showGpaOnProfile: true,
  allowLeagueInvitations: true,
};
