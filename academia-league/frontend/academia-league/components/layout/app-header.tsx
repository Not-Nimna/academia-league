"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { cn } from "@/app/leagues/components/ui/cn";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { NotificationBellDropdown } from "@/components/notifications/notification-bell-dropdown";
import {
  LEAGUES_SESSION_UPDATED_EVENT,
  readLeaguesAuthSession,
} from "@/lib/features/leagues/api";
import { logoutUser } from "@/lib/features/auth/api";
import { PROFILE_UNSAVED_CHANGES_EVENT } from "@/lib/features/profile/constants";

const participantNavItems = [
  { label: "Leagues", href: "/leagues", matches: ["/leagues"] },
  { label: "Dashboard", href: "/dashboard", matches: ["/dashboard"] },
  { label: "Manage your team", href: "/teams", matches: ["/teams"] },
  { label: "Activity", href: "/activity", matches: ["/activity", "/notifications"] },
] as const;

const adminNavItems = [
  { label: "My Leagues", href: "/leagues", matches: ["/leagues"] },
] as const;

function isActivePath(pathname: string, matches: readonly string[]) {
  return matches.some((match) =>
    pathname === match || pathname.startsWith(`${match}/`),
  );
}

export function AppHeader() {
  const pathname = usePathname();
  const [session, setSession] = useState<ReturnType<typeof readLeaguesAuthSession>>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [profileHasUnsavedChanges, setProfileHasUnsavedChanges] = useState(false);
  const username = session?.user.username ?? null;
  const avatarUrl = session?.user.avatarUrl ?? null;
  const isAdmin = session?.mode === "admin";
  const isRegisterRoute = pathname.startsWith("/register");
  const isOnboardingRoute = pathname.startsWith("/participant-onboarding");
  const isAuthRoute =
    pathname.startsWith("/login") ||
    pathname.startsWith("/recover-password") ||
    pathname.startsWith("/reset-password");
  const isProfileRoute = pathname.startsWith("/profile");
  const isHomeRoute = pathname === "/home";
  const homeHref = "/home";
  const navItems = useMemo(() => {
    return isAdmin ? adminNavItems : participantNavItems;
  }, [isAdmin]);
  const showCenterNav =
    !isAuthRoute && !isHomeRoute && !isOnboardingRoute && !isRegisterRoute;
  const showRightActions = !isAuthRoute && !isRegisterRoute;
  const showNotifications = showRightActions && !isHomeRoute;

  useEffect(() => {
    const syncSession = () => {
      setSession(readLeaguesAuthSession());
    };

    syncSession();
    window.addEventListener(LEAGUES_SESSION_UPDATED_EVENT, syncSession);
    window.addEventListener("storage", syncSession);

    return () => {
      window.removeEventListener(LEAGUES_SESSION_UPDATED_EVENT, syncSession);
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  useEffect(() => {
    if (!isProfileRoute) {
      setProfileHasUnsavedChanges(false);
      return;
    }

    const handleProfileUnsavedChanges = (event: Event) => {
      const detail = (event as CustomEvent<{ hasUnsavedChanges?: boolean }>).detail;
      setProfileHasUnsavedChanges(Boolean(detail?.hasUnsavedChanges));
    };

    window.addEventListener(
      PROFILE_UNSAVED_CHANGES_EVENT,
      handleProfileUnsavedChanges as EventListener,
    );

    return () => {
      window.removeEventListener(
        PROFILE_UNSAVED_CHANGES_EVENT,
        handleProfileUnsavedChanges as EventListener,
      );
    };
  }, [isProfileRoute]);

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    try {
      await logoutUser();
      window.location.href = "/";
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#ddd5c6] bg-[#faf8f4]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center justify-between gap-4 xl:min-w-[320px]">
          <Link
            href={homeHref}
            className="flex items-center gap-3 text-slate-800 transition-opacity hover:opacity-90"
          >
            <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-[0_8px_22px_rgba(15,23,42,0.12)]">
              <Image
                src="/grad_cap.png"
                alt="Academia League"
                width={30}
                height={30}
                className="h-8 w-8 object-contain"
                priority
              />
            </span>
            <span className="text-2xl font-light tracking-[-0.04em] text-slate-700 sm:text-3xl">
              Academia League
            </span>
          </Link>

          <div className="flex items-center gap-2 xl:hidden">
            {showRightActions ? (
              <>
                {showNotifications ? <NotificationBellDropdown /> : null}
                {username ? (
                  <div className="flex flex-col items-end leading-tight">
                    <span className="max-w-[9rem] truncate text-sm font-medium text-slate-600">
                      {username}
                    </span>
                    <button
                      type="button"
                      className="text-xs font-semibold text-slate-400 transition-colors hover:text-rose-500 cursor-pointer"
                      onClick={() => {
                        setIsLogoutConfirmOpen(true);
                      }}
                    >
                      Log out
                    </button>
                  </div>
                ) : null}
                <Link
                  href="/profile"
                  className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white text-slate-600 shadow-[0_6px_18px_rgba(15,23,42,0.1)] transition-colors hover:text-slate-900"
                  aria-label="Profile"
                >
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={username ? `${username} profile photo` : "Profile photo"}
                      width={40}
                      height={40}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <svg
                      className="h-6 w-6"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  )}
                </Link>
              </>
            ) : null}
          </div>
        </div>

        {showCenterNav ? (
          <div className="flex min-w-0 flex-1 items-center gap-6 xl:justify-center">
            <div className="hidden h-px flex-1 bg-[#d6cfbf] xl:block" />
            <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center">
              {navItems.map((item) => {
                const active = isActivePath(pathname, item.matches);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "text-lg font-light tracking-[-0.02em] text-slate-500 transition-colors hover:text-slate-900",
                      active &&
                        "text-slate-900 underline decoration-[#c8bfae] decoration-2 underline-offset-8",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="hidden h-px flex-1 bg-[#d6cfbf] xl:block" />
          </div>
        ) : (
          <div className="hidden min-w-0 flex-1 xl:block" />
        )}

        {showRightActions ? (
          <div className="hidden items-center justify-end gap-3 xl:flex xl:min-w-[220px]">
            {showNotifications ? <NotificationBellDropdown /> : null}
            {username ? (
              <div className="flex flex-col items-end leading-tight">
                <Link
                  href="/profile"
                  className="max-w-[10rem] truncate text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
                >
                  {username}
                </Link>
                <button
                  type="button"
                  className="text-xs font-semibold text-slate-400 transition-colors hover:text-rose-500 cursor-pointer"
                  onClick={() => {
                    setIsLogoutConfirmOpen(true);
                  }}
                >
                  Log out
                </button>
              </div>
            ) : null}
            <Link
              href="/profile"
              className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white text-slate-600 shadow-[0_6px_18px_rgba(15,23,42,0.1)] transition-colors hover:text-slate-900"
              aria-label="Profile"
            >
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={username ? `${username} profile photo` : "Profile photo"}
                  width={48}
                  height={48}
                  className="h-full w-full object-cover"
                />
              ) : (
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              )}
            </Link>
          </div>
        ) : (
          <div className="hidden xl:block xl:min-w-[220px]" />
        )}
      </div>
      <ConfirmationDialog
        cancelLabel="Stay signed in"
        confirmLabel={isLoggingOut ? "Logging out..." : "Log out"}
        confirmVariant="destructive"
        description={
          isProfileRoute && profileHasUnsavedChanges
            ? "You have unsaved profile changes. Logging out will discard them and end your current session."
            : "End your current session and return to the landing page."
        }
        isPending={isLoggingOut}
        onConfirm={handleLogout}
        onOpenChange={setIsLogoutConfirmOpen}
        open={isLogoutConfirmOpen}
        title="Log out now?"
      />
    </header>
  );
}
