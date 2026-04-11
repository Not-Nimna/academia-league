"use client";

import { useCallback, useEffect, useState } from "react";

import { readLeaguesAuthSession } from "@/lib/features/leagues/api";
import { markNotificationRead } from "@/lib/features/notifications/api";
import type { UseNotificationsResult } from "@/lib/features/notifications/hooks";
import type { Notification } from "@/lib/features/notifications/types";

import { fetchUserActivities } from "./api";

export {
  filterNotifications as filterActivityNotifications,
  formatNotificationDate as formatActivityDate,
  notificationTypeLabel as activityTypeLabel,
} from "@/lib/features/notifications/hooks";

export function useActivitySubmissionFeed(): UseNotificationsResult {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const session = readLeaguesAuthSession();
      if (!session?.user?.id) {
        throw new Error("No authenticated session");
      }
      const rows = await fetchUserActivities();
      setNotifications(rows.map((row) => ({ ...row, userId: session.user.id })));
    } catch {
      setError("Could not load activity.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const markAsRead = useCallback(
    async (id: string): Promise<void> => {
      const target = notifications.find((item) => item.id === id);
      const notificationId = target?.metadata?.notificationId;

      setNotifications((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
      );

      if (!notificationId) {
        return;
      }

      try {
        await markNotificationRead(String(notificationId));
      } catch {
        setError("Could not mark activity as read.");
        await load();
      }
    },
    [load, notifications],
  );

  return {
    notifications,
    isLoading,
    error,
    refetch: load,
    markAsRead,
  };
}
