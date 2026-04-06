"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  fetchNotifications,
  markNotificationRead,
} from "@/lib/features/notifications/api";
import type { Notification } from "@/lib/features/notifications/types";

export type NotificationInboxContextValue = {
  notifications: Notification[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
};

const NotificationInboxContext =
  createContext<NotificationInboxContextValue | null>(null);

export function NotificationInboxProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchNotifications();
      setNotifications(data);
    } catch {
      setError("Could not load notifications.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const markAsRead = useCallback(
    async (id: string) => {
      setNotifications((prev: Notification[]) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
      try {
        await markNotificationRead(id);
      } catch {
        setError("Could not mark as read.");
        await load();
      }
    },
    [load],
  );

  const value = useMemo(
    () => ({
      notifications,
      isLoading,
      error,
      refetch: load,
      markAsRead,
    }),
    [notifications, isLoading, error, load, markAsRead],
  );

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
