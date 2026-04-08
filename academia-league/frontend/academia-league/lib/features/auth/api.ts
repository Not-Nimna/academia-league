import { AUTH_ROUTES } from "@/lib/features/auth/constants";
import type {
  AuthenticatedSession,
  AuthTokenResponse,
  BasicApiMessage,
  ForgotPasswordResponse,
  RegisterUserInput,
} from "@/lib/features/auth/types";
import {
  clearLeaguesSession,
  normalizeBackendUser,
  readLeaguesAuthSession,
} from "@/lib/features/leagues/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:5001";

type ApiErrorPayload = {
  error?: string;
  message?: string;
};

async function parseJsonResponse<T>(response: Response): Promise<T & ApiErrorPayload> {
  const text = await response.text();
  return text ? (JSON.parse(text) as T & ApiErrorPayload) : ({} as T & ApiErrorPayload);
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

function getRedirectForUser(role: string, identifier?: string) {
  if (role === "admin") {
    return "/admin";
  }

  return "/leagues";
}

function toAuthenticatedSession(
  payload: AuthTokenResponse,
  identifier?: string,
): AuthenticatedSession {
  const user = normalizeBackendUser(payload.user);

  return {
    user,
    token: payload.token,
    refreshToken: payload.refreshToken,
    redirectTo: getRedirectForUser(user.role, identifier),
    mode: getModeForUserRole(user.role),
  };
}

async function postAuthRequest<T>(
  path: string,
  body?: Record<string, unknown>,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    ...init,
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
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "PATCH",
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

  return toAuthenticatedSession(payload, identifier);
}

export async function registerUser(
  input: RegisterUserInput,
): Promise<AuthenticatedSession> {
  const payload = await postAuthRequest<AuthTokenResponse>("/api/v1/auth/register", {
    username: input.username.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
    displayName: input.displayName?.trim() || undefined,
    role: input.role,
  });

  return toAuthenticatedSession(payload, input.email);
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

  return toAuthenticatedSession(payload, payload.user.email);
}

export async function getCurrentUser() {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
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
