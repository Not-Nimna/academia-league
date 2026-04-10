import { authenticatedJsonFetch } from "@/lib/api/authenticated-fetch";
import type { Notification } from "@/lib/features/notifications/types";

function mapActivityRow(raw: Record<string, unknown>): Notification {
  return {
    id: String(raw.id ?? ""),
    userId: "",
    type: String(raw.type ?? "league_invite") as Notification["type"],
    title: String(raw.title ?? ""),
    message: String(raw.message ?? ""),
    isRead: Boolean(raw.is_read ?? raw.isRead),
    createdAt: String(raw.created_at ?? raw.createdAt ?? new Date().toISOString()),
    metadata: (raw.metadata as Record<string, unknown> | undefined) ?? {},
  };
}

export async function fetchUserActivities(): Promise<Notification[]> {
  const payload = await authenticatedJsonFetch<{ activities: unknown[] }>(
    "/api/v1/activity",
  );
  const list = payload.activities;
  if (!Array.isArray(list)) {
    return [];
  }
  return list
    .filter((item) => item != null && typeof item === "object")
    .map((item) => mapActivityRow(item as Record<string, unknown>));
}

export async function fetchActivityById(
  submissionId: string,
): Promise<Record<string, unknown>> {
  const payload = await authenticatedJsonFetch<{ activity: Record<string, unknown> }>(
    `/api/v1/activity/${encodeURIComponent(submissionId)}`,
  );
  return payload.activity;
}
