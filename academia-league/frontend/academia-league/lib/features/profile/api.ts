import {
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_PRIVACY_SETTINGS,
  DEFAULT_PROFILE_FORM,
} from "@/lib/features/profile/constants";
import type {
  NotificationSettings,
  PrivacySettings,
  ProfileFormData,
  ProfileUser,
} from "@/lib/features/profile/types";

const MOCK_PROFILE_USER: ProfileUser = {
  ...DEFAULT_PROFILE_FORM,
  avatarUrl: "",
  settings: {
    ...DEFAULT_PRIVACY_SETTINGS,
    notifications: DEFAULT_NOTIFICATION_SETTINGS,
  },
};

export async function getProfileUser(): Promise<ProfileUser> {
  return Promise.resolve(MOCK_PROFILE_USER);
}

export async function saveProfileDetails(
  formData: ProfileFormData,
): Promise<ProfileFormData> {
  return Promise.resolve(formData);
}

export async function saveNotificationPreferences(
  settings: NotificationSettings,
): Promise<NotificationSettings> {
  return Promise.resolve(settings);
}

export async function savePrivacyPreferences(
  settings: PrivacySettings,
): Promise<PrivacySettings> {
  return Promise.resolve(settings);
}

export function getProfileInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
