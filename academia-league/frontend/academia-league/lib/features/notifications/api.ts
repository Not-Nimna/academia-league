import { readLeaguesAuthSession } from "@/lib/features/leagues/api";
import type { NotificationSettings as UserNotificationSettings } from "@/lib/features/leagues/types";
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

function notificationsAreEnabled(settings: UserNotificationSettings | undefined): boolean {
  if (!settings) {
    return true;
  }

  const values = Object.values(settings);
  return values.length === 0 ? true : values.some(Boolean);
}

function notificationsAreEnabled(settings: UserNotificationSettings | undefined): boolean {
  if (!settings) {
    return true;
  }

  const values = Object.values(settings);
  return values.length === 0 ? true : values.some(Boolean);
}

function notificationsFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return authenticatedJsonFetch<T>(path, init);
}

export async function fetchNotifications(): Promise<Notification[]> {
  try {
    const payload = await notificationsFetch<{ notifications: Record<string, unknown>[] }>("/api/v1/notifications");
    return payload.notifications.map((notification) => mapNotification(notification));
  } catch {
    const session = readLeaguesAuthSession();
    const currentUserId = session?.user.id;

    return mockNotifications.filter((notification) => !currentUserId || notification.userId === currentUserId).map((notification) => ({ ...notification }));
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
