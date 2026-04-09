"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

import { readLeaguesAuthSession } from "@/lib/features/leagues/api";

export function ActivityAuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!readLeaguesAuthSession()?.token) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [router, pathname]);

  if (typeof window === "undefined") {
    return (
      <div className="p-6 text-center text-muted-foreground">Loading…</div>
    );
  }

  if (!readLeaguesAuthSession()?.token) {
    return null;
  }

  return <>{children}</>;
}
