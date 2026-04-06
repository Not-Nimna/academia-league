import { mockNotifications } from "@/lib/features/notifications/mock";
import type { Notification } from "@/lib/features/notifications/types";

const MOCK_DELAY_MS = 200;
const MOCK_MARK_READ_MS = 50;

/**
 * Loads the notification inbox (mock until a real API exists).
 */
export async function fetchNotifications(): Promise<Notification[]> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
  return mockNotifications.map((n) => ({ ...n }));
}

/**
 * Persists read state (no-op mock; hook owns optimistic UI until backend exists).
 */
export async function markNotificationRead(id: string): Promise<void> {
  void id;
  await new Promise((r) => setTimeout(r, MOCK_MARK_READ_MS));
}
