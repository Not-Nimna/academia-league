import { AUTH_ROUTES } from "@/lib/features/auth/constants";
import type {
  AuthenticatedSession,
  AuthTokenResponse,
  BasicApiMessage,
  ForgotPasswordResponse,
  RegisterUserInput,
} from "@/lib/features/auth/types";
import { getPublicApiBaseUrl } from "@/lib/api/public-api-base";
import {
  clearLeaguesSession,
  normalizeBackendUser,
  readLeaguesAuthSession,
} from "@/lib/features/leagues/api";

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
    throw new Error(
      !response.ok
        ? `Server error (${response.status}). The API did not return JSON — often the backend is down or the wrong port. Run the Express server (Compose maps it to host port 5001) and restart Next.js.`
        : "Invalid response from server.",
    );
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

function getModeForUserRole(role: string): AuthenticatedSession["mode"] {
  return role === "admin" ? "admin" : "participant";
}

function getRedirectForUser() {
  return "/home";
}

function toAuthenticatedSession(
  payload: AuthTokenResponse,
): AuthenticatedSession {
  const user = normalizeBackendUser(payload.user);

  return {
    user,
    token: payload.token,
    refreshToken: payload.refreshToken,
    redirectTo: getRedirectForUser(),
    mode: getModeForUserRole(user.role),
  };
}

async function postAuthRequest<T>(
  path: string,
  body?: Record<string, unknown>,
  init?: RequestInit,
): Promise<T> {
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

async function patchAuthRequest<T>(
  path: string,
  body: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: "PATCH",
    cache: "no-store",
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });

  const payload = await parseJsonResponse<T>(response);
  if (!response.ok) {
    throw new Error(payload.error || payload.message || "Request failed");
  }

  return payload;
}

export async function authenticateUser(
  identifier: string,
  password: string,
): Promise<AuthenticatedSession> {
  const payload = await postAuthRequest<AuthTokenResponse>("/api/v1/auth/login", {
    identifier: identifier.trim(),
    password: password.trim(),
  });

  return toAuthenticatedSession(payload);
}

export async function registerUser(
  input: RegisterUserInput,
): Promise<AuthenticatedSession> {
  const payload = await postAuthRequest<AuthTokenResponse>("/api/v1/auth/register", {
    username: input.username.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
    displayName: input.displayName?.trim() || undefined,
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
  const response = await fetch(apiUrl("/api/v1/auth/me"), {
    cache: "no-store",
    headers: getAuthHeaders(),
  });

  const payload = await parseJsonResponse<{ user?: AuthTokenResponse["user"] }>(response);
  if (!response.ok || !payload.user) {
    throw new Error(payload.error || payload.message || "Could not load current user");
  }

  return normalizeBackendUser(payload.user);
}

export async function requestPasswordReset(
  email: string,
): Promise<ForgotPasswordResponse> {
  const payload = await postAuthRequest<ForgotPasswordResponse>("/api/v1/auth/forgot-password", {
    email: email.trim().toLowerCase(),
  });

  return {
    ...payload,
    resetPath: payload.resetToken
      ? `${AUTH_ROUTES.resetPassword}?token=${encodeURIComponent(payload.resetToken)}`
      : undefined,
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
