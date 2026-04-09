import {
  saveParticipantCourses,
  updateCurrentUserProfile,
} from "@/lib/features/auth/api";
import {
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

function normalizeCourses(courses: string[]): string[] {
  const seenCourses = new Set<string>();
  const nextCourses: string[] = [];

  for (const course of courses) {
    const courseName = course.trim();
    if (!courseName) {
      continue;
    }

    const courseKey = courseName.toLowerCase();
    if (seenCourses.has(courseKey)) {
      continue;
    }

    seenCourses.add(courseKey);
    nextCourses.push(courseName);
  }

  return nextCourses;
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

export async function saveProfileDetails(formData: ProfileFormData): Promise<ProfileFormData> {
  updateStoredSession((user) => ({
    ...user,
    displayName: formData.displayName,
    username: formData.username,
    email: formData.email,
    major: formData.major,
    university: formData.university,
    year: formData.year.toLowerCase(),
    bio: formData.bio,
  }));

  return Promise.resolve(formData);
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
  const normalizedCourses = normalizeCourses(courses);
  const session = readLeaguesAuthSession();

  if (!session) {
    return normalizedCourses;
  }

  const payload = await saveParticipantCourses(normalizedCourses);
  return [...payload.user.enrolledCourses];
}

export function getProfileInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
