"use client";

import { usePathname } from "next/navigation";
import { NotificationInboxProvider } from "@/app/notifications/components/notification-inbox-provider";
import { AppHeader } from "@/components/layout/app-header";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideHeader =
    pathname === "/" ||
    pathname === "/landing" ||
    pathname === "/register" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/leagues") ||
    pathname.startsWith("/admin");

  return (
    <NotificationInboxProvider>
      <div className="flex min-h-full flex-col">
        {hideHeader ? null : <AppHeader />}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </NotificationInboxProvider>
  );
}
