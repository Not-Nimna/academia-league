import { readLeaguesAuthSession } from "@/lib/features/leagues/api";
import { mockNotifications } from "@/lib/features/notifications/mock";
import type { Notification } from "@/lib/features/notifications/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:5001";

function mapNotification(raw: Record<string, unknown>): Notification {
  return {
    id: String(raw.id ?? ""),
    userId: String(raw.user_id ?? ""),
    type: String(raw.type ?? "league_invite") as Notification["type"],
    title: String(raw.title ?? ""),
    message: String(raw.body ?? raw.message ?? ""),
    isRead: Boolean(raw.read ?? raw.isRead),
    createdAt: String(raw.created_at ?? raw.createdAt ?? new Date().toISOString()),
    metadata: (raw.metadata as Record<string, unknown> | undefined) ?? {},
  };
}

async function notificationsFetch<T>(path: string, init?: RequestInit): Promise<T> {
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

export async function fetchNotifications(): Promise<Notification[]> {
  try {
    const payload = await notificationsFetch<{ notifications: Record<string, unknown>[] }>(
      "/api/v1/notifications",
    );
    return payload.notifications.map((notification) => mapNotification(notification));
  } catch {
    const session = readLeaguesAuthSession();
    const currentUserId = session?.user.id;

    return mockNotifications
      .filter((notification) => !currentUserId || notification.userId === currentUserId)
      .map((notification) => ({ ...notification }));
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  try {
    await notificationsFetch(`/api/v1/notifications/${id}/read`, {
      method: "PATCH",
      body: JSON.stringify({}),
    });
  } catch {
    return;
  }
}
