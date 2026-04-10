import type { League } from "@/lib/features/leagues/types";

export type DashboardStatFormat = "number" | "currency" | "percent" | "rank";
export type DashboardEventImpact = "High" | "Medium" | "Low";

export interface DashboardStat {
  id: string;
  label: string;
  value: number;
  format: DashboardStatFormat;
}

export interface DashboardLeaderboardEntry {
  userId: string;
  rank: number;
  name: string;
  avatarInitials: string;
  points: number;
  delta: number;
  isCurrentUser?: boolean;
}

export interface DashboardTrendPoint {
  label: string;
  value: number;
}

export interface DashboardComparisonMetric {
  label: string;
  yourTeam: number;
  leagueAverage: number;
  topTeam: number;
  format: Exclude<DashboardStatFormat, "rank">;
}

export interface DashboardUpcomingEvent {
  id: number;
  course: string;
  name: string;
  daysUntil: number;
  impact: DashboardEventImpact;
}

export interface DashboardProjectedRank {
  current: number;
  projected: number;
  confidence: number;
}

export interface DashboardCalendarDay {
  day: number;
  highlighted?: boolean;
  muted?: boolean;
}

export interface DashboardSnapshot {
  leagueId: string;
  stats: DashboardStat[];
  leaderboard: DashboardLeaderboardEntry[];
  pointsTrend: DashboardTrendPoint[];
  teamValueTrend: DashboardTrendPoint[];
  comparison: DashboardComparisonMetric[];
  projectedRank: DashboardProjectedRank;
  upcomingEvents: DashboardUpcomingEvent[];
  calendarMonth: string;
  calendarDays: DashboardCalendarDay[];
}

export interface DashboardState {
  isLoading: boolean;
  leagues: League[];
  selectedLeagueId: string;
  selectedLeague: League | null;
  snapshot: DashboardSnapshot | null;
  setSelectedLeagueId: (leagueId: string) => void;
}
