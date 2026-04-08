"use client";

import { useMemo, useState } from "react";

import { Button } from "@/app/leagues/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import { Input } from "@/app/leagues/components/ui/input";
import {
  NOTIFICATION_STATUS_FILTERS,
  NOTIFICATION_TYPE_FILTERS,
} from "@/lib/features/notifications/constants";
import {
  filterNotifications,
  formatNotificationDate,
  notificationTypeLabel,
} from "@/lib/features/notifications/hooks";
import { useNotificationInbox } from "@/app/notifications/components/notification-inbox-provider";
import type { NotificationType } from "@/lib/features/notifications/types";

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

const chipBase =
  "rounded-full border px-3.5 py-2 text-sm font-medium transition-colors";
const chipActive = "border-[#458bd1] bg-[#458bd1] text-white";
const chipInactive =
  "border-[#ddd5c6] bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900";

export interface NotificationFeedProps {
  title?: string;
  description?: string;
  loadingMessage?: string;
  emptyMessage?: string;
}

export function NotificationFeed({
  title = "Notifications",
  description = "Stay up to date with all your league notifications",
  loadingMessage = "Loading notifications...",
  emptyMessage = 'No notifications match your search or filters. Try clearing filters or changing the status to "All".',
}: NotificationFeedProps) {
  const { notifications, isLoading, error, refetch, markAsRead } =
    useNotificationInbox();
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<(typeof NOTIFICATION_TYPE_FILTERS)[number]["value"]>("all");
  const [statusFilter, setStatusFilter] = useState<(typeof NOTIFICATION_STATUS_FILTERS)[number]["value"]>("all");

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
    <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-[2.35rem] font-semibold tracking-[-0.05em] text-slate-950">
              {title}
            </h1>
            <p className="text-lg leading-8 text-slate-500">{description}</p>
          </div>

          <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.22)]">
            <CardHeader className="gap-4 border-b border-slate-200/80 px-6 py-6">
              <CardTitle className="text-xl tracking-[-0.03em] text-slate-900">
                Filter Notifications
              </CardTitle>
              <div className="relative min-w-[200px] flex-1">
                <span
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-hidden
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </span>
                <Input
                  type="search"
                  placeholder="Search notifications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-12 rounded-[18px] border-[#ddd5c6] bg-white pl-10 pr-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400"
                  aria-label="Search notifications"
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-5 px-6 py-6">
              <div>
                <span className="mb-3 block text-sm font-medium text-slate-500">Type</span>
                <div className="flex flex-wrap gap-2">
                  {NOTIFICATION_TYPE_FILTERS.map((filter) => (
                    <button key={filter.value} type="button" onClick={() => setTypeFilter(filter.value)} className={`${chipBase} ${typeFilter === filter.value ? chipActive : chipInactive}`}>
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="mb-3 block text-sm font-medium text-slate-500">Status</span>
                <div className="flex flex-wrap gap-2">
                  {NOTIFICATION_STATUS_FILTERS.map((filter) => (
                    <button key={filter.value} type="button" onClick={() => setStatusFilter(filter.value)} className={`${chipBase} ${statusFilter === filter.value ? chipActive : chipInactive}`}>
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {filtered.length === 0 ? (
              <div
                className="rounded-[28px] border border-[#ddd5c6] bg-white/92 px-6 py-12 text-center text-sm text-slate-500 shadow-sm"
                role="status"
              >
                {emptyMessage}
              </div>
            ) : null}
            {filtered.map((notification) => (
              <article
                key={notification.id}
                className={`rounded-[24px] border px-5 py-5 shadow-[0_18px_50px_-38px_rgba(15,23,42,0.2)] transition-colors ${
                  !notification.isRead
                    ? "border-sky-200 bg-sky-50/65"
                    : "border-[#ddd5c6] bg-white/92"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="mt-0.5">
                    <NotificationTypeIcon type={notification.type} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className={`font-semibold ${notification.type === "grade_approved" ? "text-emerald-600" : notification.type === "grade_rejected" ? "text-red-600" : "text-slate-900"}`}>
                        {notification.title}
                      </span>
                      {!notification.isRead ? <span className="h-2 w-2 shrink-0 rounded-full bg-[#458bd1]" aria-label="Unread" /> : null}
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                        {notificationTypeLabel(notification.type)}
                      </span>
                    </div>
                    <p className="text-sm leading-7 text-slate-500">{notification.message}</p>
                    {!notification.isRead ? (
                      <Button
                        type="button"
                        variant="link"
                        onClick={() => void markAsRead(notification.id)}
                        className="mt-2 h-auto p-0 text-sm font-medium text-sky-600"
                      >
                        Mark as read
                      </Button>
                    ) : null}
                  </div>
                  <time className="whitespace-nowrap text-xs text-slate-400" dateTime={notification.createdAt}>
                    {formatNotificationDate(notification.createdAt)}
                  </time>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
