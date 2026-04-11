"use client";

import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import { NotificationInboxProvider } from "@/components/notifications/notification-inbox-provider";
import { AppHeader } from "@/components/layout/app-header";
import { useSessionRecoveryGuard } from "@/lib/features/auth/hooks";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useSessionRecoveryGuard();
  const hideHeader =
    pathname === "/" ||
    pathname === "/landing";
  const notificationsEnabled =
    pathname !== "/" &&
    pathname !== "/landing" &&
    !pathname.startsWith("/login") &&
    !pathname.startsWith("/register");

  return (
    <NotificationInboxProvider enabled={notificationsEnabled}>
      <div className="flex min-h-full flex-col">
        {hideHeader ? null : <AppHeader />}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          className:
            "border border-[#ddd5c6] bg-white/96 text-slate-900 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]",
        }}
      />
    </NotificationInboxProvider>
  );
}
