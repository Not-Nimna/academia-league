export interface DashboardStat {
  id: string;
  label: string;
  value: number;
  format: "number" | "currency" | "percent" | "rank";
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  secondaryText?: string;
  initials: string;
  teamId: string;
  ownerId: string;
  totalPoints: number;
  delta: number;
  isMe: boolean;
}

export interface TrendPoint {
  label: string;
  value: number;
}

export interface ComparisonMetric {
  label: string;
  myTeam: number;
  leagueAverage: number;
  topTeam: number;
  format: "number" | "currency" | "percent";
}

export interface DashboardSnapshot {
  leagueId: string;
  leagueName: string;
  stats: DashboardStat[];
  leaderboard: LeaderboardEntry[];
  profileLeaderboard: LeaderboardEntry[];
  pointsTrend: TrendPoint[];
  teamValueTrend: TrendPoint[];
  comparison: ComparisonMetric[];
}
