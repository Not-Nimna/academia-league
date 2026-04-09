"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { ACTIVITY_ROUTES } from "@/lib/features/activity/constants";
import {
  NOTIFICATION_STATUS_FILTERS,
  NOTIFICATION_TYPE_FILTERS,
} from "@/lib/features/notifications/constants";
import {
  filterNotifications,
  formatNotificationDate,
  notificationTypeLabel,
  type UseNotificationsResult,
} from "@/lib/features/notifications/hooks";
import { useNotificationInbox } from "@/components/notifications/notification-inbox-provider";
import type { Notification, NotificationType } from "@/lib/features/notifications/types";

const ACTIVITY_TYPE_FILTERS = NOTIFICATION_TYPE_FILTERS.filter(
  (f) => f.value === "all" || f.value === "grades",
);

function NotificationTypeIcon({ type }: { type: NotificationType }) {
  const className = "h-5 w-5 shrink-0";
  switch (type) {
    case "grade_approved":
      return (
        <svg className={`${className} text-emerald-600`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      );
    case "grade_rejected":
      return (
        <svg className={`${className} text-red-600`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      );
    case "grade_submitted":
      return (
        <svg className={`${className} text-amber-500`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "rank_changed":
      return (
        <svg className={`${className} text-foreground`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
          <polyline points="17 6 23 6 23 12" />
        </svg>
      );
    case "league_join_request":
      return (
        <svg className={`${className} text-sky-600`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M19 8v6" />
          <path d="M22 11h-6" />
        </svg>
      );
    case "draft_status":
      return (
        <svg className={`${className} text-indigo-600`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M8 6h13" />
          <path d="M8 12h13" />
          <path d="M8 18h13" />
          <path d="M3 6h.01" />
          <path d="M3 12h.01" />
          <path d="M3 18h.01" />
        </svg>
      );
    case "deadline_reminder":
      return (
        <svg className={`${className} text-amber-500`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case "trade_accepted":
    case "trade_proposed":
      return (
        <svg className={`${className} text-foreground`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <polyline points="17 1 21 5 17 9" />
          <path d="M3 11V9a4 4 0 0 1 4-4h14" />
          <polyline points="7 23 3 19 7 15" />
          <path d="M21 13v2a4 4 0 0 1-4 4H3" />
        </svg>
      );
    case "achievement_unlocked":
      return (
        <svg className={`${className} text-amber-500`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <polyline points="20 12 20 22 4 22 4 12" />
          <rect x="2" y="7" width="20" height="5" />
          <line x1="12" y1="22" x2="12" y2="7" />
          <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
          <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
        </svg>
      );
    default:
      return (
        <svg className={`${className} text-muted-foreground`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      );
  }
}

const chipBase = "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors";
const chipActive = "border-primary bg-primary text-primary-foreground";
const chipInactive = "border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground";
const cardShell = "rounded-xl border bg-card p-4 shadow-sm";

export type NotificationFeedVariant = "notifications" | "activity";

function NotificationFeedItem({
  notification,
  feedVariant,
  markAsRead,
}: {
  notification: Notification;
  feedVariant: NotificationFeedVariant;
  markAsRead: (id: string) => void;
}) {
  const shellClass = `${cardShell} transition-colors ${!notification.isRead ? "border-primary/40 bg-accent/30" : ""}${feedVariant === "activity" ? " block hover:bg-accent/15" : ""}`;

  const body = (
    <div className="flex items-start gap-4">
      <div className="mt-0.5">
        <NotificationTypeIcon type={notification.type} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className={`font-semibold ${notification.type === "grade_approved" ? "text-emerald-600" : notification.type === "grade_rejected" ? "text-red-600" : "text-foreground"}`}>
            {notification.title}
          </span>
          {!notification.isRead ? <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : null}
          <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            {notificationTypeLabel(notification.type)}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{notification.message}</p>
        {!notification.isRead ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              void markAsRead(notification.id);
            }}
            className="mt-2 p-0 text-sm font-medium text-primary underline-offset-2 hover:underline"
          >
            Mark as read
          </button>
        ) : null}
      </div>
      <time className="whitespace-nowrap text-xs text-muted-foreground" dateTime={notification.createdAt}>
        {formatNotificationDate(notification.createdAt)}
      </time>
    </div>
  );

  const activitySubmissionId =
    notification.metadata?.submissionId != null
      ? String(notification.metadata.submissionId)
      : null;

  if (feedVariant === "activity") {
    if (!activitySubmissionId) {
      return <article className={shellClass}>{body}</article>;
    }

    return (
      <Link href={ACTIVITY_ROUTES.submission(activitySubmissionId)} className={shellClass}>
        {body}
      </Link>
    );
  }

  return <article className={shellClass}>{body}</article>;
}

export interface NotificationFeedProps {
  title?: string;
  description?: string;
  loadingMessage?: string;
  emptyMessage?: string;
  /** When set, load feed from this hook instead of the global notification inbox. */
  useInbox?: () => UseNotificationsResult;
  feedVariant?: NotificationFeedVariant;
}

type NotificationFeedBodyProps = Omit<NotificationFeedProps, "useInbox"> & {
  inbox: UseNotificationsResult;
};

function NotificationFeedBody({
  title = "Notifications",
  description = "Stay up to date with all your league notifications",
  loadingMessage = "Loading notifications...",
  emptyMessage = 'No notifications match your search or filters. Try clearing filters or changing the status to "All".',
  feedVariant = "notifications",
  inbox,
}: NotificationFeedBodyProps) {
  const { notifications, isLoading, error, refetch, markAsRead } = inbox;
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<(typeof NOTIFICATION_TYPE_FILTERS)[number]["value"]>("all");
  const [statusFilter, setStatusFilter] = useState<(typeof NOTIFICATION_STATUS_FILTERS)[number]["value"]>("all");

  const typeFilters =
    feedVariant === "activity" ? ACTIVITY_TYPE_FILTERS : NOTIFICATION_TYPE_FILTERS;

  const filtered = useMemo(
    () =>
      filterNotifications(notifications, {
        searchQuery,
        typeFilter,
        statusFilter:
          feedVariant === "activity" ? "all" : statusFilter,
      }),
    [notifications, searchQuery, typeFilter, statusFilter, feedVariant],
  );

  if (isLoading) {
    return <div className="p-6 text-center text-muted-foreground">{loadingMessage}</div>;
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-destructive">{error}</p>
        <button type="button" onClick={() => void refetch()} className="mt-4 rounded-md border px-4 py-2 text-sm font-medium">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-2 text-2xl font-bold text-foreground">{title}</h1>
      <p className="mb-6 text-muted-foreground">{description}</p>

      <div className={`${cardShell} mb-6`}>
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <div className="relative min-w-[200px] flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden>
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="search"
              placeholder={
                feedVariant === "activity"
                  ? "Search activity..."
                  : "Search notifications..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-input bg-input py-2 pl-9 pr-3 text-sm"
              aria-label={
                feedVariant === "activity"
                  ? "Search activity"
                  : "Search notifications"
              }
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <span className="mb-2 block text-sm text-muted-foreground">Type:</span>
            <div className="flex flex-wrap gap-2">
              {typeFilters.map((filter) => (
                <button key={filter.value} type="button" onClick={() => setTypeFilter(filter.value)} className={`${chipBase} ${typeFilter === filter.value ? chipActive : chipInactive}`}>
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
          {feedVariant === "notifications" ? (
            <div>
              <span className="mb-2 block text-sm text-muted-foreground">Status:</span>
              <div className="flex flex-wrap gap-2">
                {NOTIFICATION_STATUS_FILTERS.map((filter) => (
                  <button key={filter.value} type="button" onClick={() => setStatusFilter(filter.value)} className={`${chipBase} ${statusFilter === filter.value ? chipActive : chipInactive}`}>
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p className={`${cardShell} text-center text-sm text-muted-foreground`} role="status">
            {emptyMessage}
          </p>
        ) : null}
        {filtered.map((notification) => (
          <NotificationFeedItem
            key={notification.id}
            notification={notification}
            feedVariant={feedVariant}
            markAsRead={markAsRead}
          />
        ))}
      </div>
    </div>
  );
}

function NotificationFeedDefaultInbox(
  props: Omit<NotificationFeedProps, "useInbox">,
) {
  const inbox = useNotificationInbox();
  return <NotificationFeedBody {...props} inbox={inbox} />;
}

function NotificationFeedCustomInbox({
  useInbox,
  ...rest
}: Omit<NotificationFeedProps, "useInbox"> & {
  useInbox: () => UseNotificationsResult;
}) {
  const inbox = useInbox();
  return <NotificationFeedBody {...rest} inbox={inbox} />;
}

export function NotificationFeed({
  useInbox: useInboxProp,
  ...props
}: NotificationFeedProps) {
  if (useInboxProp) {
    return (
      <NotificationFeedCustomInbox {...props} useInbox={useInboxProp} />
    );
  }
  return <NotificationFeedDefaultInbox {...props} />;
}
