"use client";

import { useCallback, useEffect, useState } from "react";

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
    const session = readLeaguesAuthSession();
    if (!session?.token) {
      setIsLoading(false);
      setError("Not authenticated");
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    ANALYTICS_API.getMyLeagues()
      .then((data) => {
        if (cancelled) return;
        setLeagues(data);
        if (data.length > 0) setSelectedLeagueId(data[0].id);
        else setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load leagues");
        setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  // Load snapshot whenever league changes
  useEffect(() => {
    if (!selectedLeagueId) return;

    const session = readLeaguesAuthSession();
    if (!session?.token) return;

    const currentUserId = session.user.id;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    ANALYTICS_API.getSnapshot(selectedLeagueId, currentUserId)
      .then((data) => {
        if (cancelled) return;
        setSnapshot(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [selectedLeagueId]);

  return { isLoading, error, leagues, selectedLeagueId, setSelectedLeagueId, snapshot };
}
