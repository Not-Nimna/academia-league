import { authenticatedJsonFetch } from "@/lib/api/authenticated-fetch";
import type { Notification } from "@/lib/features/notifications/types";

function mapNotification(raw: Record<string, unknown>): Notification {
  return {
    id: String(raw.id ?? ""),
    userId: String(raw.user_id ?? ""),
    type: String(raw.type ?? "league_invite") as Notification["type"],
    title: String(raw.title ?? ""),
    message: String(raw.body ?? raw.message ?? ""),
    isRead: Boolean(raw.is_read ?? raw.read ?? raw.isRead),
    createdAt: String(raw.created_at ?? raw.createdAt ?? new Date().toISOString()),
    metadata: (raw.metadata as Record<string, unknown> | undefined) ?? {},
  };
}

function notificationsFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return authenticatedJsonFetch<T>(path, init);
}

export async function fetchNotifications(): Promise<Notification[]> {
  const payload = await notificationsFetch<{ notifications: unknown }>(
    "/api/v1/notifications",
  );
  const list = payload.notifications;
  if (!Array.isArray(list)) {
    return [];
  }
  return list.map((row) => mapNotification(row as Record<string, unknown>));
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
