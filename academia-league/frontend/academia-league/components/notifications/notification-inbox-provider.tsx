"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  useNotifications,
  type UseNotificationsResult,
} from "@/lib/features/notifications/hooks";

export type NotificationInboxContextValue = UseNotificationsResult;

const NotificationInboxContext =
  createContext<NotificationInboxContextValue | null>(null);

export function NotificationInboxProvider({
  children,
  enabled = true,
}: {
  children: ReactNode;
  enabled?: boolean;
}) {
  const value = useNotifications(enabled);

  return (
    <NotificationInboxContext.Provider value={value}>
      {children}
    </NotificationInboxContext.Provider>
  );
}

export function useNotificationInbox(): NotificationInboxContextValue {
  const ctx = useContext(NotificationInboxContext);
  if (!ctx) {
    throw new Error(
      "useNotificationInbox must be used within NotificationInboxProvider",
    );
  }
  return ctx;
}
