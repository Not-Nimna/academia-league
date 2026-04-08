"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { NotificationBellDropdown } from "@/components/notifications/notification-bell-dropdown";
import { readLeaguesSession } from "@/lib/features/leagues/api";

type HeaderRole = "public" | "participant" | "admin";

export function AppHeader() {
  const pathname = usePathname();
  const sessionUser = readLeaguesSession();
  const role: HeaderRole = !sessionUser
    ? "public"
    : sessionUser.role === "admin" || sessionUser.role === "moderator"
      ? "admin"
      : "participant";

  const homeHref = "/leagues";
  const navItems = useMemo(() => {
    if (role === "admin") {
      return [{ href: "/leagues", label: "My Leagues" }];
    }

    if (role === "participant") {
      return [
        { href: "/leagues", label: "Leagues" },
        { href: "/dashboard", label: "Dashboard" },
        { href: "/teams", label: "Manage Team" },
      ];
    }

    return [];
  }, [role]);

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href={homeHref}
            className="flex items-center gap-3 text-foreground"
          >
            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-primary/10">
              <Image
                src="/grad_cap.png"
                alt="Academia League"
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
                priority
              />
            </span>
            <span className="text-sm font-semibold tracking-tight sm:text-base">
              Academia League
            </span>
          </Link>

          {navItems.length > 0 ? (
            <nav className="hidden items-center gap-2 md:flex">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/leagues"
                    ? pathname === "/leagues"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-full px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </div>

        <div className="flex items-center gap-1">
          <NotificationBellDropdown />
          <Link
            href="/profile"
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            aria-label="Profile"
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
