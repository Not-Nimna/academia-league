import { authenticatedJsonFetch } from "@/lib/api/authenticated-fetch";

export async function fetchUserActivities(): Promise<Record<string, unknown>[]> {
  const payload = await authenticatedJsonFetch<{ activities: unknown[] }>(
    "/api/v1/activity",
  );
  const list = payload.activities;
  if (!Array.isArray(list)) {
    return [];
  }
  return list.map((item) =>
    item != null && typeof item === "object"
      ? (item as Record<string, unknown>)
      : {},
  );
}

export async function fetchActivityById(
  submissionId: string,
): Promise<Record<string, unknown>> {
  const payload = await authenticatedJsonFetch<{ activity: Record<string, unknown> }>(
    `/api/v1/activity/${encodeURIComponent(submissionId)}`,
  );
  return payload.activity;
}
