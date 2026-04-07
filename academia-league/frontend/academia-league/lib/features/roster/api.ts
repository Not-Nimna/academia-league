import {
  mockFindPlayers,
  mockRoster,
  mockTeamPerformance,
  mockTeams,
  mockTop5Teams,
  mockUpcomingDeadlines,
} from "@/lib/features/leagues/data/mock/teams";
import type { RosterMember } from "@/lib/features/leagues/types";
import type {
  FindPlayerCandidate,
  RosterFeatureData,
  RosterSortOption,
  RosterStatusFilter,
} from "@/lib/features/roster/types";

export function getRosterFeatureData(): RosterFeatureData {
  return {
    team: mockTeams[0],
    roster: mockRoster,
    teamPerformance: mockTeamPerformance,
    topTeams: mockTop5Teams,
    upcomingDeadlines: mockUpcomingDeadlines,
    availablePlayers: mockFindPlayers,
  };
}

export function filterRoster(
  roster: RosterMember[],
  searchQuery: string,
  statusFilter: RosterStatusFilter,
) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return roster.filter((player) => {
    const matchesSearch =
      normalizedQuery.length === 0 ||
      player.user.displayName.toLowerCase().includes(normalizedQuery) ||
      player.user.email.toLowerCase().includes(normalizedQuery);
    const matchesStatus =
      statusFilter === "all" || player.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
}

export function sortRoster(
  roster: RosterMember[],
  sortBy: RosterSortOption,
) {
  const sortedRoster = [...roster];

  sortedRoster.sort((left, right) => {
    switch (sortBy) {
      case "worth-high":
        return right.worth - left.worth;
      case "worth-low":
        return left.worth - right.worth;
      case "points-high":
        return right.points - left.points;
      case "points-low":
        return left.points - right.points;
      default:
        return 0;
    }
  });

  return sortedRoster;
}

export function filterFindPlayers(
  players: FindPlayerCandidate[],
  searchQuery: string,
  majorFilter: string,
) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return players.filter((player) => {
    const matchesSearch =
      normalizedQuery.length === 0 ||
      player.name.toLowerCase().includes(normalizedQuery) ||
      player.major.toLowerCase().includes(normalizedQuery);
    const matchesMajor =
      majorFilter === "all" || player.major.toLowerCase() === majorFilter;

    return matchesSearch && matchesMajor;
  });
}

export function getPlayerInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
