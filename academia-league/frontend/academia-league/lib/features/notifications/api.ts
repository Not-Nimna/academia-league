import { readLeaguesAuthSession } from "@/lib/features/leagues/api";
import type { NotificationSettings as UserNotificationSettings } from "@/lib/features/leagues/types";
import type { Notification } from "@/lib/features/notifications/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:5001";

const mockNotifications: Notification[] = [
  {
    id: "notif-admin-1",
    userId: "admin-existing-demo",
    type: "league_join_request",
    title: "Join request pending",
    message:
      "Emma Evans requested to join Software Warriors. Review the request from the admin workspace.",
    isRead: false,
    createdAt: "2024-03-08T19:10:00",
    metadata: {
      leagueId: "league-1",
      requesterId: "user-5",
    },
  },
  {
    id: "notif-1",
    userId: "user-1",
    type: "grade_approved",
    title: "Grade Approved",
    message:
      "Your CS301 Midterm grade was approved by Prof. Williams. Final score: 92/100. This grade has been added to your team's total points for the Spring League.",
    isRead: false,
    createdAt: "2024-03-08T17:57:00",
  },
  {
    id: "notif-2",
    userId: "user-1",
    type: "grade_rejected",
    title: "Grade Rejected",
    message:
      "Your ENG101 Research Essay evidence was rejected. Reason: The uploaded transcript does not match the assignment specified. Please resubmit with the correct documentation.",
    isRead: false,
    createdAt: "2024-03-07T11:15:00",
  },
  {
    id: "notif-3",
    userId: "user-1",
    type: "grade_submitted",
    title: "Grade Submitted",
    message:
      "Alex Chen submitted a CS301 Midterm Exam grade for review. Score reported: 88/100. The grade is pending approval from the league moderator.",
    isRead: true,
    createdAt: "2024-03-06T09:40:00",
  },
  {
    id: "notif-4",
    userId: "user-1",
    type: "rank_changed",
    title: "Rank Changed",
    message:
      'Your team moved up to Rank #3 in Software Engineering League! You overtook "Code Crushers" after the latest grade submissions. Keep up the momentum!',
    isRead: true,
    createdAt: "2024-03-05T18:10:00",
  },
  {
    id: "notif-5",
    userId: "user-1",
    type: "deadline_reminder",
    title: "Deadline Reminder",
    message:
      "STAT200 Quiz 5 deadline is tomorrow at 11:59 PM. Make sure your team member submits their grade evidence before the cutoff to earn league points.",
    isRead: true,
    createdAt: "2024-03-05T14:00:00",
  },
  {
    id: "notif-6",
    userId: "user-1",
    type: "trade_accepted",
    title: "Trade Accepted",
    message:
      "Your trade with Algo Aces was accepted! You received David Park (GPA 3.9, CS Major) in exchange for Emily Torres (GPA 3.7, Data Science Major). Your roster has been updated.",
    isRead: true,
    createdAt: "2024-03-04T16:30:00",
  },
  {
    id: "notif-7",
    userId: "user-1",
    type: "achievement_unlocked",
    title: "Achievement Unlocked",
    message:
      'Congratulations! Your team earned the "Dean\'s List Streak" achievement for having 3 consecutive A-grade submissions. +50 bonus points added to your league score.',
    isRead: true,
    createdAt: "2024-03-03T10:15:00",
  },
];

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

function notificationsAreEnabled(
  settings: UserNotificationSettings | undefined,
): boolean {
  if (!settings) {
    return true;
  }

  const values = Object.values(settings);
  return values.length === 0 ? true : values.some(Boolean);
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
  const session = readLeaguesAuthSession();

  if (!notificationsAreEnabled(session?.user.settings.notifications)) {
    return [];
  }

  try {
    const payload = await notificationsFetch<{ notifications: Record<string, unknown>[] }>(
      "/api/v1/notifications",
    );
    return payload.notifications.map((notification) => mapNotification(notification));
  } catch {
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
