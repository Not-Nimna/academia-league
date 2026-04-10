"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  filterFindPlayers,
  filterRoster,
  getRosterPlayerDetailForLeague,
  getRosterFeatureData,
  sortRoster,
} from "@/lib/features/roster/api";
import type {
  FindPlayerCandidate,
  PlayerDetailState,
  RosterSortOption,
  RosterStatusFilter,
} from "@/lib/features/roster/types";

export function useRosterTabState() {
  const {
    team,
    roster: initialRoster,
    teamPerformance,
    topTeams,
    upcomingDeadlines,
    availablePlayers,
  } = getRosterFeatureData();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<RosterStatusFilter>("all");
  const [sortBy, setSortBy] = useState<RosterSortOption>("worth-high");
  const [findPlayerSearch, setFindPlayerSearch] = useState("");
  const [majorFilter, setMajorFilter] = useState("all");
  const [roster, setRoster] = useState(initialRoster);
  const [selectedRosterPlayerId, setSelectedRosterPlayerId] = useState<
    string | null
  >(null);
  const [selectedAddPlayerId, setSelectedAddPlayerId] = useState<string | null>(
    null,
  );
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);

  const filteredRoster = sortRoster(
    filterRoster(roster, searchQuery, statusFilter),
    sortBy,
  );
  const filteredFindPlayers = filterFindPlayers(
    availablePlayers,
    findPlayerSearch,
    majorFilter,
  );
  const selectedRosterPlayer =
    roster.find((player) => player.id === selectedRosterPlayerId) ?? null;
  const selectedAddPlayer =
    availablePlayers.find((player) => player.id === selectedAddPlayerId) ?? null;
  const budgetRemaining = team.budget - team.budgetUsed;

  function openPlayerProfile(playerId: string) {
    setSelectedRosterPlayerId(playerId);
    setShowProfileDialog(true);
  }

  function openRemovePlayer(playerId: string) {
    setSelectedRosterPlayerId(playerId);
    setShowRemoveDialog(true);
  }

  function openAddPlayer(playerId: string) {
    setSelectedAddPlayerId(playerId);
    setShowAddDialog(true);
  }

  function handleWatchlist(playerName: string) {
    toast.success(`${playerName} added to watchlist`);
  }

  function handleNudge(playerName: string) {
    toast.success(`Nudge sent to ${playerName}`);
  }

  function handleRemovePlayer() {
    if (!selectedRosterPlayer) {
      return;
    }

    setRoster((currentRoster) =>
      currentRoster.filter((player) => player.id !== selectedRosterPlayer.id),
    );
    toast.success(`${selectedRosterPlayer.user.displayName} removed from team`);
    setShowRemoveDialog(false);
    setSelectedRosterPlayerId(null);
  }

  function handleAddPlayer() {
    if (!selectedAddPlayer) {
      return;
    }

    toast.success(`${selectedAddPlayer.name} added to roster`);
    setShowAddDialog(false);
    setSelectedAddPlayerId(null);
  }

  function handleViewCandidate(candidate: FindPlayerCandidate) {
    toast.info(`Viewing ${candidate.name}'s full profile`);
  }

  return {
    budgetRemaining,
    filteredFindPlayers,
    filteredRoster,
    findPlayerSearch,
    majorFilter,
    roster,
    searchQuery,
    selectedAddPlayer,
    selectedRosterPlayer,
    showAddDialog,
    showProfileDialog,
    showRemoveDialog,
    sortBy,
    statusFilter,
    team,
    teamPerformance,
    topTeams,
    upcomingDeadlines,
    setFindPlayerSearch,
    setMajorFilter,
    setSearchQuery,
    setShowAddDialog,
    setShowProfileDialog,
    setShowRemoveDialog,
    setSortBy,
    setStatusFilter,
    handleAddPlayer,
    handleNudge,
    handleRemovePlayer,
    handleViewCandidate,
    handleWatchlist,
    openAddPlayer,
    openPlayerProfile,
    openRemovePlayer,
  };
}

export function useRosterPlayerDetail(
  userId: string,
  leagueId?: string | null,
): PlayerDetailState {
  const [snapshot, setSnapshot] = useState<PlayerDetailState["snapshot"]>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    void getRosterPlayerDetailForLeague(userId, leagueId)
      .then((nextSnapshot) => {
        if (!cancelled) {
          setSnapshot(nextSnapshot);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [leagueId, userId]);

  return {
    isLoading,
    snapshot,
  };
}
