"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { AUTH_ROUTES } from "@/lib/features/auth/constants";
import { isMobileViewport } from "@/lib/mobile-routing";

export function MobileLandingRedirect() {
  const router = useRouter();

  useEffect(() => {
    if (isMobileViewport()) {
      router.replace(`${AUTH_ROUTES.signIn}?mode=participant`);
    }
  }, [router]);

  return null;
}
