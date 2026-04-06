"use client";

import { useMemo, useState } from "react";
import {
  NOTIFICATION_STATUS_FILTERS,
  NOTIFICATION_TYPE_FILTERS,
  filterNotifications,
  formatNotificationDate,
  notificationTypeLabel,
  useNotificationFeed,
} from "@/lib/features/notifications/hooks";
import type { NotificationType } from "@/lib/features/notifications/types";

function NotificationTypeIcon({ type }: { type: NotificationType }) {
  const className = "h-5 w-5 shrink-0";
  switch (type) {
    case "grade_approved":
      return (
        <svg
          className={`${className} text-emerald-600`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      );
    case "grade_rejected":
      return (
        <svg
          className={`${className} text-red-600`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      );
    case "grade_submitted":
      return (
        <svg
          className={`${className} text-amber-500`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "rank_changed":
      return (
        <svg
          className={`${className} text-zinc-900 dark:text-zinc-100`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
          <polyline points="17 6 23 6 23 12" />
        </svg>
      );
    case "deadline_reminder":
      return (
        <svg
          className={`${className} text-amber-500`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case "trade_accepted":
    case "trade_proposed":
      return (
        <svg
          className={`${className} text-zinc-900 dark:text-zinc-100`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <polyline points="17 1 21 5 17 9" />
          <path d="M3 11V9a4 4 0 0 1 4-4h14" />
          <polyline points="7 23 3 19 7 15" />
          <path d="M21 13v2a4 4 0 0 1-4 4H3" />
        </svg>
      );
    case "achievement_unlocked":
      return (
        <svg
          className={`${className} text-amber-500`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <polyline points="20 12 20 22 4 22 4 12" />
          <rect x="2" y="7" width="20" height="5" />
          <line x1="12" y1="22" x2="12" y2="7" />
          <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
          <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
        </svg>
      );
    default:
      return (
        <svg
          className={`${className} text-zinc-400`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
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

const chipBase =
  "rounded-md px-3 py-1.5 text-sm font-medium transition-colors border";
const chipActive =
  "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900";
const chipInactive =
  "border-zinc-300 bg-transparent text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800";

const cardShell =
  "rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950";

export interface NotificationFeedProps {
  title?: string;
  description?: string;
  loadingMessage?: string;
  emptyMessage?: string;
}

export function NotificationFeed({
  title = "Notifications",
  description = "Stay up to date with all your league notifications",
  loadingMessage = "Loading notifications…",
  emptyMessage = 'No notifications match your search or filters. Try clearing filters or changing the status to "All".',
}: NotificationFeedProps) {
  const { notifications, isLoading, error, refetch, markAsRead } =
    useNotificationFeed();
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<
    (typeof NOTIFICATION_TYPE_FILTERS)[number]["value"]
  >("all");
  const [statusFilter, setStatusFilter] = useState<
    (typeof NOTIFICATION_STATUS_FILTERS)[number]["value"]
  >("all");

  const filtered = useMemo(
    () =>
      filterNotifications(notifications, {
        searchQuery,
        typeFilter,
        statusFilter,
      }),
    [notifications, searchQuery, typeFilter, statusFilter],
  );

  if (isLoading) {
    return (
      <div className="p-6 text-center text-zinc-500 dark:text-zinc-400">
        {loadingMessage}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-600 dark:text-red-400">{error}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium dark:border-zinc-600"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-2 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        {title}
      </h1>
      <p className="mb-6 text-zinc-600 dark:text-zinc-400">{description}</p>

      <div className={`${cardShell} mb-6`}>
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <div className="relative min-w-[200px] flex-1">
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              aria-hidden
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="search"
              placeholder="Search notifications…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-zinc-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-zinc-600 dark:bg-zinc-900"
              aria-label="Search notifications"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <span className="mb-2 block text-sm text-zinc-500 dark:text-zinc-400">
              Type:
            </span>
            <div className="flex flex-wrap gap-2">
              {NOTIFICATION_TYPE_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setTypeFilter(filter.value)}
                  className={`${chipBase} ${
                    typeFilter === filter.value ? chipActive : chipInactive
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="mb-2 block text-sm text-zinc-500 dark:text-zinc-400">
              Status:
            </span>
            <div className="flex flex-wrap gap-2">
              {NOTIFICATION_STATUS_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setStatusFilter(filter.value)}
                  className={`${chipBase} ${
                    statusFilter === filter.value ? chipActive : chipInactive
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p
            className={`${cardShell} text-center text-sm text-zinc-600 dark:text-zinc-400`}
            role="status"
          >
            {emptyMessage}
          </p>
        ) : null}
        {filtered.map((notification) => (
          <article
            key={notification.id}
            className={`${cardShell} transition-colors ${
              !notification.isRead
                ? "border-zinc-400 dark:border-zinc-500"
                : ""
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="mt-0.5">
                <NotificationTypeIcon type={notification.type} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span
                    className={`font-semibold ${
                      notification.type === "grade_approved"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : notification.type === "grade_rejected"
                          ? "text-red-600 dark:text-red-400"
                          : "text-zinc-900 dark:text-zinc-50"
                    }`}
                  >
                    {notification.title}
                  </span>
                  {!notification.isRead ? (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-zinc-900 dark:bg-zinc-100"
                      aria-label="Unread"
                    />
                  ) : null}
                  <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {notificationTypeLabel(notification.type)}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {notification.message}
                </p>
                {!notification.isRead ? (
                  <button
                    type="button"
                    onClick={() => void markAsRead(notification.id)}
                    className="mt-2 p-0 text-sm font-medium text-zinc-900 underline-offset-2 hover:underline dark:text-zinc-100"
                  >
                    Mark as read
                  </button>
                ) : null}
              </div>
              <time
                className="whitespace-nowrap text-xs text-zinc-500 dark:text-zinc-400"
                dateTime={notification.createdAt}
              >
                {formatNotificationDate(notification.createdAt)}
              </time>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
