import { getPublicApiBaseUrl } from "@/lib/api/public-api-base";
import { readLeaguesAuthSession } from "@/lib/features/leagues/api";

export async function authenticatedJsonFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const session = readLeaguesAuthSession();
  if (!session?.token) {
    throw new Error("No authenticated session");
  }

  const base = getPublicApiBaseUrl();
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;

  const response = await fetch(url, {
    ...init,
    cache: init?.cache ?? "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.token}`,
      ...(init?.headers ?? {}),
    },
  });

  const text = await response.text();
  let payload: T & { error?: string };
  try {
    payload = text
      ? (JSON.parse(text) as T & { error?: string })
      : ({} as T & { error?: string });
  } catch {
    throw new Error(
      response.ok
        ? "Invalid server response"
        : `Request failed (${response.status})`,
    );
  }

  if (!response.ok) {
    throw new Error(payload.error || `Request failed (${response.status})`);
  }

  return payload;
}
