import type {
  RosterMember,
  Team,
  TeamPerformance,
} from "@/lib/features/leagues/types";

export type RosterStatusFilter = "all" | "active" | "bench" | "inactive";

export type RosterSortOption =
  | "worth-high"
  | "worth-low"
  | "points-high"
  | "points-low";

export interface FindPlayerCandidate {
  id: string;
  name: string;
  major: string;
  gpa: number;
  worth: number;
}

export interface TopTeamEntry {
  rank: number;
  name: string;
  points: number;
}

export interface UpcomingDeadline {
  id: number;
  course: string;
  name: string;
  code: string;
  date: string;
  status: string;
}

export interface RosterFeatureData {
  team: Team;
  roster: RosterMember[];
  teamPerformance: TeamPerformance;
  topTeams: TopTeamEntry[];
  upcomingDeadlines: UpcomingDeadline[];
  availablePlayers: FindPlayerCandidate[];
}
