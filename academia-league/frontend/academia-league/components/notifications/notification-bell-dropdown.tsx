"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useNotificationInbox } from "@/components/notifications/notification-inbox-provider";
import { ACTIVITY_ROUTES } from "@/lib/features/activity/constants";
import { formatNotificationDate } from "@/lib/features/notifications/hooks";
import type { NotificationType } from "@/lib/features/notifications/types";

const INITIAL_VISIBLE = 4;
const LOAD_MORE_STEP = 4;

function DropdownNotificationIcon({ type }: { type: NotificationType }) {
  const box = "flex h-9 w-9 shrink-0 items-center justify-center rounded-full";
  switch (type) {
    case "grade_approved":
      return (
        <span className={`${box} bg-emerald-500 text-white`} aria-hidden>
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      );
    case "grade_rejected":
      return (
        <span className={`${box} bg-amber-500 text-white`} aria-hidden>
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </span>
      );
    case "grade_submitted":
      return (
        <span className={`${box} bg-primary text-primary-foreground`} aria-hidden>
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        </span>
      );
    case "rank_changed":
      return (
        <span className={`${box} bg-warning text-warning-foreground`} aria-hidden>
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
            <path d="M4 22h16" />
            <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
            <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
            <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
          </svg>
        </span>
      );
    case "league_join_request":
      return (
        <span className={`${box} bg-sky-600 text-white`} aria-hidden>
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M19 8v6" />
            <path d="M22 11h-6" />
          </svg>
        </span>
      );
    case "draft_status":
      return (
        <span className={`${box} bg-indigo-600 text-white`} aria-hidden>
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M8 6h13" />
            <path d="M8 12h13" />
            <path d="M8 18h13" />
            <path d="M3 6h.01" />
            <path d="M3 12h.01" />
            <path d="M3 18h.01" />
          </svg>
        </span>
      );
    default:
      return (
        <span className={`${box} bg-muted text-muted-foreground`} aria-hidden>
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </span>
      );
  }
}

function sortByCreatedAtDesc<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function NotificationBellDropdown() {
  const panelId = useId();
  const { notifications, markAsRead, error, refetch } = useNotificationInbox();
  const [open, setOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const rootRef = useRef<HTMLDivElement>(null);

  const sorted = useMemo(
    () => sortByCreatedAtDesc(notifications),
    [notifications],
  );
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );
  const visible = sorted.slice(0, visibleCount);
  const hasMore = sorted.length > visibleCount;

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onPointer = (e: MouseEvent) => {
      const el = rootRef.current;
      if (el && !el.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open, close]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className="relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen((o) => {
            const next = !o;
            if (next) setVisibleCount(INITIAL_VISIBLE);
            return next;
          });
        }}
      >
        <span className="sr-only">Open notifications</span>
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          id={panelId}
          className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,22rem)] rounded-xl border bg-popover shadow-lg"
          role="dialog"
          aria-label="Notifications"
        >
          <div className="flex items-baseline justify-between border-b px-4 py-3">
            <span className="text-sm font-semibold text-popover-foreground">
              Notifications
            </span>
            <span className="text-xs text-muted-foreground">
              {unreadCount} unread
            </span>
          </div>

          <ul className="max-h-[min(24rem,70vh)] overflow-y-auto py-1">
            {error ? (
              <li className="px-4 py-4 text-center">
                <p className="text-sm text-destructive">{error}</p>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="mt-2 text-sm font-medium text-primary underline-offset-2 hover:underline"
                >
                  Retry
                </button>
              </li>
            ) : visible.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-muted-foreground">
                No notifications yet.
              </li>
            ) : (
              visible.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    className={`flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/50 ${
                      !n.isRead ? "bg-accent/50" : "bg-popover"
                    }`}
                    onClick={() => {
                      if (!n.isRead) void markAsRead(n.id);
                    }}
                  >
                    <DropdownNotificationIcon type={n.type} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-primary">
                        {n.title}
                      </p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {n.message}
                      </p>
                    </div>
                    <time
                      className="shrink-0 text-xs text-muted-foreground"
                      dateTime={n.createdAt}
                    >
                      {formatNotificationDate(n.createdAt)}
                    </time>
                  </button>
                </li>
              ))
            )}
          </ul>

          {hasMore ? (
            <div className="border-t px-4 py-2 text-center">
              <button
                type="button"
                className="text-sm font-medium text-primary hover:underline"
                onClick={() => setVisibleCount((c) => c + LOAD_MORE_STEP)}
              >
                Load more
              </button>
            </div>
          ) : null}

          <div className="border-t px-4 py-3 text-center">
            <Link
              href={ACTIVITY_ROUTES.feed}
              className="text-sm font-medium text-primary hover:underline"
              onClick={close}
            >
              View all notifications
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
