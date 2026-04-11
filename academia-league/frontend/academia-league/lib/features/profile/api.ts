import { getPublicApiBaseUrl } from "@/lib/api/public-api-base";
import { authenticatedJsonFetch } from "@/lib/api/authenticated-fetch";
import { normalizeCourseList } from "@/lib/features/courses/utils";
import {
  saveParticipantCourses,
  updateCurrentUserProfile,
} from "@/lib/features/auth/api";
import {
  normalizeBackendUser,
  persistLeaguesSession,
  readLeaguesAuthSession,
} from "@/lib/features/leagues/api";
import type { User } from "@/lib/features/leagues/types";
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

type ProfileResponsePayload = {
  user?: Record<string, unknown>;
  selectedMode?: "participant" | "admin";
};

function profileApiUrl(path: string): string {
  const base = getPublicApiBaseUrl();
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

async function parseProfileResponse<T>(response: Response): Promise<T & { error?: string; message?: string }> {
  const text = await response.text();
  if (!text) {
    return {} as T & { error?: string; message?: string };
  }

  try {
    return JSON.parse(text) as T & { error?: string; message?: string };
  } catch {
    throw new Error("Server returned an invalid response.");
  }
}

function syncProfileResponse(payload: ProfileResponsePayload): ProfileUser {
  if (!payload.user) {
    throw new Error("Profile response is missing user data.");
  }

  const session = readLeaguesAuthSession();
  const user = normalizeBackendUser(payload.user);

  if (session) {
    persistLeaguesSession({
      ...session,
      mode: payload.selectedMode || session.mode || user.selectedMode,
      user,
    });
  }

  return mapSessionUserToProfile(user);
}

function mapSessionUserToProfile(user: User): ProfileUser {
  return {
    displayName: user.displayName,
    username: user.username,
    email: user.email,
    major: user.major,
    university: user.university,
    year: user.year.charAt(0).toUpperCase() + user.year.slice(1),
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    courses: [...user.enrolledCourses],
    settings: {
      showProfilePublicly: user.settings.showProfilePublicly,
      showGpaOnProfile: user.settings.showGpaOnProfile,
      allowLeagueInvitations: user.settings.allowLeagueInvitations,
      notifications: {
        ...DEFAULT_NOTIFICATION_SETTINGS,
        ...user.settings.notifications,
      },
    },
  };
}

function mapBackendProfileUser(raw: Record<string, unknown>): ProfileUser {
  const normalized = normalizeBackendUser(raw);
  return mapSessionUserToProfile(normalized);
}

function updateStoredSession(transform: (user: User) => User) {
  const session = readLeaguesAuthSession();
  if (!session) {
    return null;
  }

  const nextUser = transform(session.user);
  persistLeaguesSession({
    ...session,
    user: nextUser,
  });

  return nextUser;
}

export async function getProfileUser(): Promise<ProfileUser> {
  const session = readLeaguesAuthSession();
  if (!session?.user) {
    return {
      ...DEFAULT_PROFILE_FORM,
      avatarUrl: "",
      courses: [],
      settings: {
        ...DEFAULT_PRIVACY_SETTINGS,
        notifications: DEFAULT_NOTIFICATION_SETTINGS,
      },
    };
  }

  return mapSessionUserToProfile(session.user);
}

export async function getPublicProfileUser(userId: string): Promise<ProfileUser> {
  const payload = await authenticatedJsonFetch<{ user: Record<string, unknown> }>(
    `/api/v1/profiles/${encodeURIComponent(userId)}`,
  );

  if (!payload.user) {
    throw new Error("Profile not found.");
  }

  return mapBackendProfileUser(payload.user);
}

export async function saveProfileDetails(formData: ProfileFormData): Promise<ProfileFormData> {
  const payload = await updateCurrentUserProfile({
    displayName: formData.displayName,
    username: formData.username,
    email: formData.email,
    major: formData.major,
    university: formData.university,
    bio: formData.bio,
  });

  return {
    displayName: payload.user.displayName,
    username: payload.user.username,
    email: payload.user.email,
    major: payload.user.major,
    university: payload.user.university,
    year: payload.user.year.charAt(0).toUpperCase() + payload.user.year.slice(1),
    bio: payload.user.bio,
  };
}

export async function saveNotificationPreferences(
  settings: NotificationSettings,
): Promise<NotificationSettings> {
  const payload = await updateCurrentUserProfile({
    notificationsEnabled: Object.values(settings).some(Boolean),
  });

  return {
    ...payload.user.settings.notifications,
  };
}

export async function savePrivacyPreferences(
  settings: PrivacySettings,
): Promise<PrivacySettings> {
  const payload = await updateCurrentUserProfile({
    profilePrivate: !settings.showProfilePublicly,
    showGpaOnProfile: settings.showGpaOnProfile,
    allowLeagueInvitations: settings.allowLeagueInvitations,
  });

  return {
    showProfilePublicly: payload.user.settings.showProfilePublicly,
    showGpaOnProfile: payload.user.settings.showGpaOnProfile,
    allowLeagueInvitations: payload.user.settings.allowLeagueInvitations,
  };
}

export async function saveProfileCourses(courses: string[]): Promise<string[]> {
  const normalizedCourses = normalizeCourseList(courses);
  const session = readLeaguesAuthSession();

  if (!session) {
    return normalizedCourses;
  }

  const payload = await saveParticipantCourses(normalizedCourses);
  return [...payload.user.enrolledCourses];
}

export async function uploadProfileAvatar(file: File): Promise<ProfileUser> {
  const session = readLeaguesAuthSession();
  if (!session?.token) {
    throw new Error("You must be signed in to upload a profile photo.");
  }

  const formData = new FormData();
  formData.append("avatar", file);

  const response = await fetch(profileApiUrl("/api/v1/users/me/avatar"), {
    method: "POST",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${session.token}`,
    },
    body: formData,
  });

  const payload = await parseProfileResponse<ProfileResponsePayload>(response);
  if (!response.ok) {
    throw new Error(payload.error || payload.message || "Could not upload profile photo.");
  }

  return syncProfileResponse(payload);
}

export async function removeProfileAvatar(): Promise<ProfileUser> {
  const session = readLeaguesAuthSession();
  if (!session?.token) {
    throw new Error("You must be signed in to remove a profile photo.");
  }

  const response = await fetch(profileApiUrl("/api/v1/users/me/avatar"), {
    method: "DELETE",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${session.token}`,
    },
  });

  const payload = await parseProfileResponse<ProfileResponsePayload>(response);
  if (!response.ok) {
    throw new Error(payload.error || payload.message || "Could not remove profile photo.");
  }

  return syncProfileResponse(payload);
}

export function getProfileInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
