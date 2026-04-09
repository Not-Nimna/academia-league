export interface DashboardStat {
  id: string;
  label: string;
  value: number;
  format: "number" | "currency" | "percent" | "rank";
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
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

export interface UpcomingEvent {
  id: number;
  name: string;
  component: string;
  daysUntil: number;
  impact: "High" | "Medium" | "Low";
}

export interface CalendarDay {
  day: number;
  highlighted: boolean;
  muted: boolean;
}

export interface ProjectedRank {
  current: number;
  projected: number;
  confidence: number;
}

export interface DashboardSnapshot {
  leagueId: string;
  leagueName: string;
  stats: DashboardStat[];
  leaderboard: LeaderboardEntry[];
  pointsTrend: TrendPoint[];
  teamValueTrend: TrendPoint[];
  comparison: ComparisonMetric[];
  projectedRank: ProjectedRank;
  upcomingEvents: UpcomingEvent[];
  calendarMonth: string;
  calendarDays: CalendarDay[];
}
