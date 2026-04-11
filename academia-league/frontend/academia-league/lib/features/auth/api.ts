import { AUTH_ROUTES } from "@/lib/features/auth/constants";
import type { AuthMode, AuthenticatedSession, AuthTokenResponse, BasicApiMessage, ForgotPasswordResponse, RegisterUserInput, UserModeResponse } from "@/lib/features/auth/types";
import { getPublicApiBaseUrl } from "@/lib/api/public-api-base";
import { validateCourseSelection } from "@/lib/features/courses/api";
import { clearLeaguesSession, normalizeBackendUser, persistLeaguesSession, readLeaguesAuthSession } from "@/lib/features/leagues/api";

function apiUrl(path: string): string {
  const base = getPublicApiBaseUrl();
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

type ApiErrorPayload = {
  error?: string;
  message?: string;
};

async function parseJsonResponse<T>(response: Response): Promise<T & ApiErrorPayload> {
  const text = await response.text();
  if (!text) {
    return {} as T & ApiErrorPayload;
  }

  try {
    return JSON.parse(text) as T & ApiErrorPayload;
  } catch {
    throw new Error(`Expected JSON from ${response.url}, but received a non-JSON response.`);
  }
}

function getAuthHeaders(headers?: HeadersInit) {
  const nextHeaders = new Headers(headers);

  if (!nextHeaders.has("Content-Type")) {
    nextHeaders.set("Content-Type", "application/json");
  }

  const session = readLeaguesAuthSession();
  if (session?.token && !nextHeaders.has("Authorization")) {
    nextHeaders.set("Authorization", `Bearer ${session.token}`);
  }

  return nextHeaders;
}

function getModeForUser(user: ReturnType<typeof normalizeBackendUser>): AuthMode {
  return user.selectedMode || (user.role === "admin" ? "admin" : "participant");
}

function getRedirectForUser() {
  return "/home";
}

function isSessionInvalidStatus(status: number) {
  return status === 401 || status === 403 || status === 404;
}

function normalizeCourseList(courses: string[]) {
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

function toAuthenticatedSession(payload: AuthTokenResponse): AuthenticatedSession {
  const user = normalizeBackendUser(payload.user);

  return {
    user,
    token: payload.token,
    refreshToken: payload.refreshToken,
    redirectTo: getRedirectForUser(),
    mode: getModeForUser(user),
    needsParticipantOnboarding: payload.needsParticipantOnboarding ?? (user.selectedMode === "participant" && user.enrolledCourses.length === 0),
  };
}

async function postAuthRequest<T>(path: string, body?: Record<string, unknown>, init?: RequestInit): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: "POST",
    ...init,
    cache: init?.cache ?? "no-store",
    headers: getAuthHeaders(init?.headers),
    body: body ? JSON.stringify(body) : init?.body,
  });

  const payload = await parseJsonResponse<T>(response);
  if (!response.ok) {
    throw new Error(payload.error || payload.message || "Request failed");
  }

  return payload;
}

async function retryWithRefreshedSession<T>(request: () => Promise<Response>): Promise<T & ApiErrorPayload> {
  const initialResponse = await request();
  let payload = await parseJsonResponse<T>(initialResponse);

  if (isSessionInvalidStatus(initialResponse.status)) {
    const session = readLeaguesAuthSession();
    if (initialResponse.status === 401 && session?.refreshToken) {
      try {
        const refreshedSession = await refreshAuthSession(session.refreshToken);
        persistLeaguesSession({
          mode: refreshedSession.mode,
          user: refreshedSession.user,
          token: refreshedSession.token,
          refreshToken: refreshedSession.refreshToken,
        });

        const retryResponse = await request();
        payload = await parseJsonResponse<T>(retryResponse);

        if (isSessionInvalidStatus(retryResponse.status)) {
          clearLeaguesSession();
          throw new Error("Your session expired. Please sign in again.");
        }

        if (!retryResponse.ok) {
          throw new Error(payload.error || payload.message || "Request failed");
        }

        return payload;
      } catch {
        clearLeaguesSession();
        throw new Error("Your session expired. Please sign in again.");
      }
    }

    clearLeaguesSession();
    throw new Error("Your session expired. Please sign in again.");
  }

  if (!initialResponse.ok) {
    if (isSessionInvalidStatus(initialResponse.status)) {
      clearLeaguesSession();
      throw new Error("Your session expired. Please sign in again.");
    }

    throw new Error(payload.error || payload.message || "Request failed");
  }

  return payload;
}

async function patchAuthRequest<T>(path: string, body: Record<string, unknown>): Promise<T> {
  return retryWithRefreshedSession<T>(() =>
    fetch(apiUrl(path), {
      method: "PATCH",
      cache: "no-store",
      headers: getAuthHeaders(),
      body: JSON.stringify(body),
    }),
  );
}

async function putAuthRequest<T>(path: string, body: Record<string, unknown>): Promise<T> {
  return retryWithRefreshedSession<T>(() =>
    fetch(apiUrl(path), {
      method: "PUT",
      cache: "no-store",
      headers: getAuthHeaders(),
      body: JSON.stringify(body),
    }),
  );
}

async function getAuthRequest<T>(path: string): Promise<T & ApiErrorPayload> {
  return retryWithRefreshedSession<T>(() =>
    fetch(apiUrl(path), {
      cache: "no-store",
      headers: getAuthHeaders(),
    }),
  );
}

export async function authenticateUser(identifier: string, password: string, selectedMode?: AuthMode): Promise<AuthenticatedSession> {
  const payload = await postAuthRequest<AuthTokenResponse>("/api/v1/auth/login", {
    email: identifier.trim().toLowerCase(),
    password: password.trim(),
    selectedMode,
  });

  return toAuthenticatedSession(payload);
}

export async function registerUser(input: RegisterUserInput): Promise<AuthenticatedSession> {
  const payload = await postAuthRequest<AuthTokenResponse>("/api/v1/auth/register", {
    username: input.username.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
    displayName: input.displayName?.trim() || undefined,
    major: input.major?.trim() || undefined,
  });

  return toAuthenticatedSession(payload);
}

export async function logoutUser() {
  const session = readLeaguesAuthSession();
  if (!session?.token) {
    clearLeaguesSession();
    return;
  }

  try {
    await postAuthRequest<BasicApiMessage>("/api/v1/auth/logout", {
      refreshToken: session.refreshToken,
    });
  } catch {
    // A stale access token should not block client-side logout.
  } finally {
    clearLeaguesSession();
  }
}

export async function refreshAuthSession(refreshToken?: string) {
  const tokenToUse = refreshToken || readLeaguesAuthSession()?.refreshToken;
  if (!tokenToUse) {
    throw new Error("Refresh token is required");
  }

  const payload = await postAuthRequest<AuthTokenResponse>("/api/v1/auth/refresh", {
    refreshToken: tokenToUse,
  });

  return toAuthenticatedSession(payload);
}

export async function getCurrentUser() {
  const payload = await getAuthRequest<{
    user?: AuthTokenResponse["user"];
    needsParticipantOnboarding?: boolean;
  }>("/api/v1/auth/me");
  if (!payload.user) {
    throw new Error(payload.error || payload.message || "Could not load current user");
  }

  return normalizeBackendUser(payload.user);
}

function syncStoredSessionFromUserModePayload(payload: UserModeResponse) {
  const session = readLeaguesAuthSession();
  const user = normalizeBackendUser(payload.user);

  if (!session) {
    return {
      ...payload,
      user,
    };
  }

  persistLeaguesSession({
    ...session,
    mode: payload.selectedMode,
    user,
  });

  return {
    ...payload,
    user,
  };
}

function syncLocalSessionUserProfile(updates: Record<string, unknown>) {
  const session = readLeaguesAuthSession();
  if (!session) {
    throw new Error("No active session");
  }

  const nextNotificationsEnabled = updates.notificationsEnabled !== undefined ? Boolean(updates.notificationsEnabled) : undefined;
  const nextUser = {
    ...session.user,
    displayName: updates.displayName !== undefined ? String(updates.displayName || "").trim() : session.user.displayName,
    username: updates.username !== undefined ? String(updates.username || "").trim() : session.user.username,
    email: updates.email !== undefined ? String(updates.email || "").trim() : session.user.email,
    major: updates.major !== undefined ? String(updates.major || "").trim() : session.user.major,
    university: updates.university !== undefined ? String(updates.university || "").trim() : session.user.university,
    year:
      updates.year !== undefined
        ? String(updates.year || "")
            .trim()
            .toLowerCase()
        : session.user.year,
    bio: updates.bio !== undefined ? String(updates.bio || "").trim() : session.user.bio,
    settings: {
      ...session.user.settings,
      showProfilePublicly: updates.profilePrivate !== undefined ? !Boolean(updates.profilePrivate) : session.user.settings.showProfilePublicly,
      showGpaOnProfile: updates.showGpaOnProfile !== undefined ? Boolean(updates.showGpaOnProfile) : session.user.settings.showGpaOnProfile,
      allowLeagueInvitations: updates.allowLeagueInvitations !== undefined ? Boolean(updates.allowLeagueInvitations) : session.user.settings.allowLeagueInvitations,
      notifications:
        nextNotificationsEnabled === undefined
          ? session.user.settings.notifications
          : {
              scoreUpdates: nextNotificationsEnabled,
              leaderboardChanges: nextNotificationsEnabled,
              draftReminders: nextNotificationsEnabled,
              leagueInvitations: nextNotificationsEnabled,
              weeklySummary: nextNotificationsEnabled,
              tradeAlerts: nextNotificationsEnabled,
              gradeStatusUpdates: nextNotificationsEnabled,
            },
    },
  };

  persistLeaguesSession({
    ...session,
    user: nextUser,
  });

  return {
    user: nextUser,
    selectedMode: session.mode || nextUser.selectedMode,
    courses: nextUser.enrolledCourses,
    needsParticipantOnboarding: nextUser.selectedMode === "participant" && nextUser.enrolledCourses.length === 0,
  };
}

function syncLocalSessionState(
  selectedMode: AuthMode,
  options?: {
    courses?: string[];
    major?: string;
  },
) {
  const session = readLeaguesAuthSession();
  if (!session) {
    throw new Error("No active session");
  }

  const nextCourses = options?.courses ? normalizeCourseList(options.courses) : session.user.enrolledCourses;
  const user = {
    ...session.user,
    selectedMode,
    major: options?.major !== undefined ? options.major.trim() : session.user.major,
    enrolledCourses: nextCourses,
  };

  persistLeaguesSession({
    ...session,
    mode: selectedMode,
    user,
  });

  return {
    user,
    selectedMode,
    courses: nextCourses,
    needsParticipantOnboarding: selectedMode === "participant" && nextCourses.length === 0,
  };
}

export async function updateSelectedMode(selectedMode: AuthMode) {
  const session = readLeaguesAuthSession();
  if (session && !session.token) {
    return syncLocalSessionState(selectedMode);
  }

  const payload = await patchAuthRequest<UserModeResponse>("/api/v1/users/me/mode", {
    selectedMode,
  });
  const updatedState = syncStoredSessionFromUserModePayload(payload);
  const nextSession = readLeaguesAuthSession();

  if (!nextSession?.refreshToken) {
    return updatedState;
  }

  const refreshedSession = await refreshAuthSession(nextSession.refreshToken);
  persistLeaguesSession({
    mode: refreshedSession.mode,
    user: refreshedSession.user,
    token: refreshedSession.token,
    refreshToken: refreshedSession.refreshToken,
  });

  return {
    ...updatedState,
    user: refreshedSession.user,
    selectedMode: refreshedSession.mode,
    needsParticipantOnboarding: refreshedSession.needsParticipantOnboarding,
  };
}

export async function updateCurrentUserProfile(updates: Record<string, unknown>) {
  const session = readLeaguesAuthSession();
  if (session && !session.token) {
    return syncLocalSessionUserProfile(updates);
  }

  const payload = await patchAuthRequest<UserModeResponse>("/api/v1/users/me", updates);

  return syncStoredSessionFromUserModePayload(payload);
}

export async function getParticipantOnboardingState() {
  const session = readLeaguesAuthSession();
  if (session && !session.token) {
    return syncLocalSessionState(session.user.selectedMode || session.mode || "participant");
  }

  const payload = await getAuthRequest<UserModeResponse>("/api/v1/users/me/courses");

  return syncStoredSessionFromUserModePayload(payload);
}

export async function saveParticipantCourses(courses: string[]) {
  const validatedCourses = await validateCourseSelection(courses);
  const session = readLeaguesAuthSession();
  if (session && !session.token) {
    return syncLocalSessionState("participant", { courses: validatedCourses });
  }

  const payload = await putAuthRequest<UserModeResponse>("/api/v1/users/me/courses", {
    courses: validatedCourses,
  });

  return syncStoredSessionFromUserModePayload(payload);
}

export async function saveParticipantSetup(input: { courses: string[]; major: string }) {
  const session = readLeaguesAuthSession();
  const validatedCourses = await validateCourseSelection(input.courses);
  const major = input.major.trim();

  if (session && !session.token) {
    return syncLocalSessionState("participant", {
      courses: validatedCourses,
      major,
    });
  }

  const payload = await putAuthRequest<UserModeResponse>("/api/v1/users/me/courses", {
    courses: validatedCourses,
    major,
  });

  return syncStoredSessionFromUserModePayload(payload);
}

export async function requestPasswordReset(email: string): Promise<ForgotPasswordResponse> {
  const payload = await postAuthRequest<ForgotPasswordResponse>("/api/v1/auth/forgot-password", {
    email: email.trim().toLowerCase(),
  });

  return {
    ...payload,
    resetPath: payload.resetToken ? `${AUTH_ROUTES.resetPassword}?token=${encodeURIComponent(payload.resetToken)}` : undefined,
  };
}

export async function resetPassword(token: string, password: string) {
  return postAuthRequest<BasicApiMessage>("/api/v1/auth/reset-password", {
    token,
    password,
  });
}

export async function changePassword(currentPassword: string, newPassword: string) {
  return patchAuthRequest<BasicApiMessage>("/api/v1/auth/change-password", {
    currentPassword,
    newPassword,
  });
}
