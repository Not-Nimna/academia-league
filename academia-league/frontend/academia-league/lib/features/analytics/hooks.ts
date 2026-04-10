"use client";

import { useEffect, useState } from "react";

import { readLeaguesAuthSession } from "@/lib/features/leagues/api";

import { ANALYTICS_API } from "./api";
import type { DashboardSnapshot } from "./types";

export interface DashboardState {
  isLoading: boolean;
  error: string | null;
  leagues: { id: string; name: string }[];
  selectedLeagueId: string;
  setSelectedLeagueId: (id: string) => void;
  snapshot: DashboardSnapshot | null;
}

export function useDashboardState(): DashboardState {
  const [leagues, setLeagues] = useState<{ id: string; name: string }[]>([]);
  const [selectedLeagueId, setSelectedLeagueId] = useState("");
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load leagues once on mount
  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const session = readLeaguesAuthSession();
      if (!session?.token) {
        if (!cancelled) {
          setIsLoading(false);
          setError("Not authenticated");
        }
        return;
      }

      if (!cancelled) {
        setIsLoading(true);
      }

      try {
        const data = await ANALYTICS_API.getMyLeagues();
        if (cancelled) return;

        const requestedLeagueId =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("leagueId") ?? ""
            : "";

        setLeagues(data);
        if (data.length > 0) {
          const preferredLeague = data.find((league) => league.id === requestedLeagueId);
          setSelectedLeagueId(preferredLeague?.id ?? data[0].id);
        } else {
          setIsLoading(false);
        }
      } catch (err: unknown) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load leagues");
        setIsLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, []);

  // Load snapshot whenever league changes
  useEffect(() => {
    if (!selectedLeagueId) return;

    let cancelled = false;

    void (async () => {
      const session = readLeaguesAuthSession();
      if (!session?.token) return;

      if (!cancelled) {
        setIsLoading(true);
        setError(null);
      }

      try {
        const data = await ANALYTICS_API.getSnapshot(selectedLeagueId, session.user.id);
        if (cancelled) return;
        setSnapshot(data);
      } catch (err: unknown) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    })();

    return () => { cancelled = true; };
  }, [selectedLeagueId]);

  return { isLoading, error, leagues, selectedLeagueId, setSelectedLeagueId, snapshot };
}
