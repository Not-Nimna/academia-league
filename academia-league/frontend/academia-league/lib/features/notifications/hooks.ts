"use client";

import { useNotificationInbox } from "@/lib/features/notifications/inbox-provider";
import type { Notification, NotificationFeedFilters, NotificationStatusFilter, NotificationType, NotificationTypeFilter } from "@/lib/features/notifications/types";

const TYPE_MAP: Partial<Record<NotificationTypeFilter, NotificationType[]>> = {
  grades: ["grade_approved", "grade_rejected", "grade_submitted"],
  trades: ["trade_accepted", "trade_proposed"],
  rank: ["rank_changed"],
  deadlines: ["deadline_reminder"],
  league: ["league_invite", "league_join_request", "draft_status"],
  achievements: ["achievement_unlocked"],
};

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
      const allowed = TYPE_MAP[typeFilter];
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

export function useNotificationFeed() {
  return useNotificationInbox();
}

export const NOTIFICATION_TYPE_FILTERS: {
  value: NotificationTypeFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "grades", label: "Grades" },
  { value: "trades", label: "Trades" },
  { value: "rank", label: "Rank" },
  { value: "deadlines", label: "Deadlines" },
  { value: "team", label: "Team" },
  { value: "league", label: "League" },
  { value: "achievements", label: "Achievements" },
];

export const NOTIFICATION_STATUS_FILTERS: {
  value: NotificationStatusFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
];
