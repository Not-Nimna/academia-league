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
  gpa?: number | null;
  worth: number;
}

export interface TeamRosterDashboard {
  rosterSize: number;
  rosterLimit: number;
  budgetRemaining: number;
  bestPerformer: string | null;
  pointsThisWeek: number;
  topTeams: TopTeamEntry[];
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

export type PlayerAssessmentTab = "overview" | "submitted" | "history";

export interface PlayerRecentChange {
  id: string;
  title: string;
  dateLabel: string;
  worthImpact: number;
}

export interface PlayerAssessment {
  id: string;
  course: string;
  type: string;
  assessment: string;
  grade: string;
  points: number;
  worthImpact: number;
  evidence: string;
  status: "approved" | "pending" | "rejected";
  tab: PlayerAssessmentTab;
}

export interface PlayerDetailStats {
  currentWorth: number;
  seasonPoints: number;
  recentChangePercent: number;
  pendingItems: number;
}

export interface PlayerDetailSnapshot {
  player: RosterMember;
  team: Team;
  isOnRoster: boolean;
  stats: PlayerDetailStats;
  recentChanges: PlayerRecentChange[];
  assessments: PlayerAssessment[];
}

export interface PlayerDetailState {
  isLoading: boolean;
  snapshot: PlayerDetailSnapshot | null;
}
