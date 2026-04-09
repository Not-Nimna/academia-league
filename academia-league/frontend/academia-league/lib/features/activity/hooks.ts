"use client";

import { useCallback, useEffect, useState } from "react";

import { readLeaguesAuthSession } from "@/lib/features/leagues/api";
import { fetchNotifications } from "@/lib/features/notifications/api";
import type { UseNotificationsResult } from "@/lib/features/notifications/hooks";
import type { Notification } from "@/lib/features/notifications/types";

import { fetchUserActivities } from "./api";
import { mapSubmissionActivityToNotification } from "./map-to-notification";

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
      const [rows, notificationRows] = await Promise.all([
        fetchUserActivities(),
        fetchNotifications(),
      ]);

      const submissionNotifications = rows.map((row) =>
        mapSubmissionActivityToNotification(row, session.user.id),
      );

      const merged = [...notificationRows, ...submissionNotifications].sort(
        (left, right) =>
          new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
      );

      setNotifications(merged);
    } catch {
      setError("Could not load activity.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const markAsRead = useCallback(async (): Promise<void> => {
    /* submissions have no read endpoint */
  }, []);

  return {
    notifications,
    isLoading,
    error,
    refetch: load,
    markAsRead,
  };
}
