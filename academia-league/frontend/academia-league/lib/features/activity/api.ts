import { mockActivityNotifications } from "@/lib/features/activity/mock";
import type { ActivityNotification } from "@/lib/features/activity/types";

/**
 * Loads the activity feed. Replace with real HTTP when the backend is ready.
 */
export async function fetchActivityFeed(): Promise<ActivityNotification[]> {
  await new Promise((r) => setTimeout(r, 200));
  return mockActivityNotifications.map((n) => ({ ...n }));
}
