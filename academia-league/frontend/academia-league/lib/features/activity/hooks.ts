"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchActivityFeed } from "@/lib/features/activity/api";
import type {
  ActivityFeedFilters,
  ActivityNotification,
  ActivityNotificationType,
  ActivityStatusFilter,
  ActivityTypeFilter,
} from "@/lib/features/activity/types";

const TYPE_MAP: Partial<Record<ActivityTypeFilter, ActivityNotificationType[]>> =
  {
    grades: ["grade_approved", "grade_rejected", "grade_submitted"],
    trades: ["trade_accepted", "trade_proposed"],
    rank: ["rank_changed"],
    deadlines: ["deadline_reminder"],
    achievements: ["achievement_unlocked"],
  };

export function filterActivityNotifications(
  notifications: ActivityNotification[],
  filters: ActivityFeedFilters,
): ActivityNotification[] {
  const q = filters.searchQuery.trim().toLowerCase();
  const { typeFilter, statusFilter } = filters;

  return notifications.filter((notification) => {
    if (
      q &&
      !notification.title.toLowerCase().includes(q) &&
      !notification.message.toLowerCase().includes(q)
    ) {
      return false;
    }
    if (statusFilter === "unread" && notification.isRead) return false;
    if (statusFilter === "read" && !notification.isRead) return false;
    if (typeFilter !== "all") {
      const allowed = TYPE_MAP[typeFilter];
      if (allowed && !allowed.includes(notification.type)) {
        return false;
      }
    }
    return true;
  });
}

export function formatActivityDate(dateString: string): string {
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

export function activityTypeLabel(type: ActivityNotificationType): string {
  const labels: Partial<Record<ActivityNotificationType, string>> = {
    grade_approved: "Grades",
    grade_rejected: "Grades",
    grade_submitted: "Grades",
    rank_changed: "Rank",
    deadline_reminder: "Deadlines",
    trade_accepted: "Trades",
    trade_proposed: "Trades",
    achievement_unlocked: "Achievements",
    league_invite: "League",
  };
  return labels[type] ?? "Activity";
}

export function useActivityFeed() {
  const [notifications, setNotifications] = useState<ActivityNotification[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchActivityFeed();
      setNotifications(data);
    } catch {
      setError("Could not load activity.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev: ActivityNotification[]) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    );
  }, []);

  return {
    notifications,
    isLoading,
    error,
    refetch: load,
    markAsRead,
  };
}

export const ACTIVITY_TYPE_FILTERS: { value: ActivityTypeFilter; label: string }[] =
  [
    { value: "all", label: "All" },
    { value: "grades", label: "Grades" },
    { value: "trades", label: "Trades" },
    { value: "rank", label: "Rank" },
    { value: "deadlines", label: "Deadlines" },
    { value: "team", label: "Team" },
    { value: "league", label: "League" },
    { value: "achievements", label: "Achievements" },
  ];

export const ACTIVITY_STATUS_FILTERS: {
  value: ActivityStatusFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
];
