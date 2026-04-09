"use client";

import { useCallback, useEffect, useState } from "react";
import { LEAGUES_SESSION_UPDATED_EVENT } from "@/lib/features/leagues/api";
import { fetchNotifications, markNotificationRead } from "@/lib/features/notifications/api";
import { NOTIFICATION_TYPE_MAP } from "@/lib/features/notifications/constants";
import type { Notification, NotificationFeedFilters, NotificationType } from "@/lib/features/notifications/types";

export type UseNotificationsResult = {
  notifications: Notification[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
};

export function useNotifications(enabled = true): UseNotificationsResult {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!enabled) {
      setNotifications([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchNotifications();
      setNotifications(data);
    } catch {
      setNotifications([]);
      setError("Could not load notifications.");
    } finally {
      setIsLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleWindowFocus = () => {
      void load();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void load();
      }
    };

    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener(LEAGUES_SESSION_UPDATED_EVENT, handleWindowFocus);

    return () => {
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener(LEAGUES_SESSION_UPDATED_EVENT, handleWindowFocus);
    };
  }, [enabled, load]);

  const handleMarkAsRead = useCallback(
    async (id: string) => {
      if (!enabled) {
        return;
      }

      setNotifications((prev: Notification[]) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      try {
        await markNotificationRead(id);
      } catch {
        setError("Could not mark as read.");
        await load();
      }
    },
    [enabled, load],
  );

  return {
    notifications,
    isLoading,
    error,
    refetch: load,
    markAsRead: handleMarkAsRead,
  };
}

export function filterNotifications(notifications: Notification[], filters: NotificationFeedFilters): Notification[] {
  const q = filters.searchQuery.trim().toLowerCase();
  const { typeFilter, statusFilter } = filters;

  return notifications.filter((notification) => {
    if (q && !notification.title.toLowerCase().includes(q) && !notification.message.toLowerCase().includes(q)) {
      return false;
    }
    if (statusFilter === "unread" && notification.isRead) return false;
    if (statusFilter === "read" && !notification.isRead) return false;
    if (typeFilter !== "all") {
      const allowed: readonly NotificationType[] = NOTIFICATION_TYPE_MAP[typeFilter];
      if (allowed && !allowed.includes(notification.type)) {
        return false;
      }
    }
    return true;
  });
}

export function formatNotificationDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (hours < 24) {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }
  if (days < 7) {
    return (
      date.toLocaleDateString("en-US", { weekday: "short" }) +
      " at " +
      date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    );
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function notificationTypeLabel(type: NotificationType): string {
  const labels: Partial<Record<NotificationType, string>> = {
    grade_approved: "Grades",
    grade_rejected: "Grades",
    grade_submitted: "Grades",
    rank_changed: "Rank",
    deadline_reminder: "Deadlines",
    trade_accepted: "Trades",
    trade_proposed: "Trades",
    achievement_unlocked: "Achievements",
    league_invite: "League",
    league_join_request: "League",
    draft_status: "League",
  };
  return labels[type] ?? "Activity";
}
