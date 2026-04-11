"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

import { authenticatedJsonFetch } from "@/lib/api/authenticated-fetch";
import { clearLeaguesSession, readLeaguesAuthSession } from "@/lib/features/leagues/api";

const AUTH_PATH_PREFIXES = ["/login", "/register"];

function isAuthPath(pathname: string) {
  return AUTH_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isInvalidSessionError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  return /Request failed \((401|403|404)\)|No authenticated session|session expired|User not found/i.test(
    error.message,
  );
}

export function useSessionRecoveryGuard() {
  const pathname = usePathname();
  const router = useRouter();
  const handlingInvalidSessionRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || isAuthPath(pathname)) {
      return;
    }

    const session = readLeaguesAuthSession();
    if (!session?.token) {
      return;
    }

    let cancelled = false;

    const recoverSession = async () => {
      try {
        await authenticatedJsonFetch("/api/v1/auth/me");
      } catch (error) {
        if (cancelled || !isInvalidSessionError(error) || handlingInvalidSessionRef.current) {
          return;
        }

        handlingInvalidSessionRef.current = true;
        clearLeaguesSession();
        toast.error("Your session is no longer active. Please sign in again.");
        router.replace("/login");
      }
    };

    void recoverSession();

    const handleFocus = () => {
      void recoverSession();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void recoverSession();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      handlingInvalidSessionRef.current = false;
    };
  }, [pathname, router]);
}
