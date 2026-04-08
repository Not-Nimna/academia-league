import { readLeaguesAuthSession } from "@/lib/features/leagues/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:5001";

export async function authenticatedJsonFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const session = readLeaguesAuthSession();
  if (!session?.token) {
    throw new Error("No authenticated session");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.token}`,
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(payload.error || "Request failed");
  }

  return payload;
}
