"use client";

import { NotificationInboxProvider } from "@/lib/features/notifications/inbox-provider";
import { AppHeader } from "@/components/layout/app-header";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <NotificationInboxProvider>
      <div className="flex min-h-full flex-col">
        <AppHeader />
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </NotificationInboxProvider>
  );
}
