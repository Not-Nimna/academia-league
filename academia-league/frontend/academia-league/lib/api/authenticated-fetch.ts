import { getPublicApiBaseUrl } from "@/lib/api/public-api-base";
import {
  clearLeaguesSession,
  normalizeBackendUser,
  persistLeaguesSession,
  readLeaguesAuthSession,
} from "@/lib/features/leagues/api";

function isSessionInvalidStatus(status: number) {
  return status === 401 || status === 403 || status === 404;
}

async function refreshLeaguesSessionIfPossible(): Promise<boolean> {
  const session = readLeaguesAuthSession();
  if (!session?.refreshToken) {
    return false;
  }

  const base = getPublicApiBaseUrl();
  const response = await fetch(`${base}/api/v1/auth/refresh`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
  });

  const text = await response.text();
  let payload: { token?: string; refreshToken?: string; user?: Record<string, unknown> };
  try {
    payload = text ? (JSON.parse(text) as typeof payload) : {};
  } catch {
    return false;
  }

  if (!response.ok || !payload.token || !payload.user) {
    return false;
  }

  const user = normalizeBackendUser(payload.user);
  persistLeaguesSession({
    token: payload.token,
    refreshToken: payload.refreshToken,
    mode: user.selectedMode,
    user,
  });

  return true;
}

export async function authenticatedJsonFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const session = readLeaguesAuthSession();
  if (!session?.token && !(await refreshLeaguesSessionIfPossible())) {
    throw new Error("No authenticated session");
  }

  const activeSession = readLeaguesAuthSession();
  if (!activeSession?.token) {
    throw new Error("No authenticated session");
  }

  const base = getPublicApiBaseUrl();
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;

  const makeRequest = (token: string) =>
    fetch(url, {
      ...init,
      cache: init?.cache ?? "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(init?.headers ?? {}),
      },
    });

  let response = await makeRequest(activeSession.token);
  if (response.status === 401 && (await refreshLeaguesSessionIfPossible())) {
    const refreshedSession = readLeaguesAuthSession();
    if (refreshedSession?.token) {
      response = await makeRequest(refreshedSession.token);
    }
  }

  const text = await response.text();
  let payload: T & { error?: string };
  try {
    payload = text
      ? (JSON.parse(text) as T & { error?: string })
      : ({} as T & { error?: string });
  } catch {
    if (isSessionInvalidStatus(response.status)) {
      clearLeaguesSession();
      throw new Error("Your session is no longer active. Please sign in again.");
    }

    throw new Error(
      response.ok
        ? "Invalid server response"
        : `Request failed (${response.status})`,
    );
  }

  if (!response.ok) {
    if (isSessionInvalidStatus(response.status)) {
      clearLeaguesSession();
      throw new Error("Your session is no longer active. Please sign in again.");
    }

    throw new Error(payload.error || `Request failed (${response.status})`);
  }

  return payload;
}
