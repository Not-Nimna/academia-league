"use client";

import { useEffect, useMemo, useState } from "react";

import type { League } from "@/lib/features/leagues/types";

import { ANALYTICS_API } from "./api";
import type { DashboardSnapshot, DashboardState } from "./types";

export function useDashboardState(): DashboardState {
  const [leagues, setLeagues] = useState<League[]>([]);
  const [selectedLeagueId, setSelectedLeagueId] = useState("");
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadLeagues() {
      setIsLoading(true);

      try {
        const nextLeagues = await ANALYTICS_API.getDashboardLeagues();

        if (cancelled) {
          return;
        }

        setLeagues(nextLeagues);
        setSelectedLeagueId((current) => current || nextLeagues[0]?.id || "");
        if (nextLeagues.length === 0) {
          setIsLoading(false);
        }
      } finally {
        // Snapshot loading owns the steady-state loading flag once a league is selected.
      }
    }

    void loadLeagues();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedLeagueId) {
      return;
    }

    let cancelled = false;

    async function loadSnapshot() {
      setIsLoading(true);

      try {
        const nextSnapshot = await ANALYTICS_API.getDashboardSnapshot(selectedLeagueId);

        if (!cancelled) {
          setSnapshot(nextSnapshot);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadSnapshot();

    return () => {
      cancelled = true;
    };
  }, [selectedLeagueId]);

  const selectedLeague = useMemo(
    () => leagues.find((league) => league.id === selectedLeagueId) ?? null,
    [leagues, selectedLeagueId],
  );

  return {
    isLoading,
    leagues,
    selectedLeagueId,
    selectedLeague,
    snapshot,
    setSelectedLeagueId,
  };
}
