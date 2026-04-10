import {
  mockLeaderboard,
  mockLeagueComparison,
  mockLeagues,
  mockLeagueStats,
  mockPointsOverTime,
  mockProjectedRank,
  mockTeamValueOverTime,
  mockUpcomingEvents,
  mockUsers,
} from "@/lib/features/leagues/data/mock";
import type { League } from "@/lib/features/leagues/types";

import {
  DASHBOARD_CALENDAR_DAYS,
  DASHBOARD_CALENDAR_MONTH,
} from "./constants";
import type {
  DashboardComparisonMetric,
  DashboardLeaderboardEntry,
  DashboardProjectedRank,
  DashboardSnapshot,
  DashboardStat,
  DashboardTrendPoint,
  DashboardUpcomingEvent,
} from "./types";

function getLeagueIndex(leagueId: string) {
  return Math.max(
    0,
    mockLeagues.findIndex((league) => league.id === leagueId),
  );
}

function toStatList(leagueIndex: number): DashboardStat[] {
  return [
    {
      id: "rank",
      label: "League Rank",
      value: Math.max(1, mockLeagueStats.leagueRank + (leagueIndex % 3) - 1),
      format: "rank",
    },
    {
      id: "points",
      label: "Total Points",
      value: mockLeagueStats.totalPoints + leagueIndex * 74,
      format: "number",
    },
    {
      id: "team-value",
      label: "Team Value",
      value: mockLeagueStats.teamValue + leagueIndex * 165,
      format: "currency",
    },
    {
      id: "progress",
      label: "League Progress",
      value: Math.min(94, mockLeagueStats.leagueProgress + leagueIndex * 6),
      format: "percent",
    },
  ];
}

function toLeaderboard(leagueIndex: number, stats: DashboardStat[]): DashboardLeaderboardEntry[] {
  const totalPoints = stats.find((stat) => stat.id === "points")?.value ?? mockLeagueStats.totalPoints;

  return mockLeaderboard.map((entry, entryIndex) => ({
    userId:
      mockUsers.find((user) => user.displayName === entry.name)?.id ??
      `leaderboard-user-${entryIndex + 1}`,
    rank: entry.rank,
    name: entry.name,
    avatarInitials: entry.avatarInitials,
    isCurrentUser: entry.isCurrentUser,
    points: entry.isCurrentUser ? totalPoints : entry.points - leagueIndex * (entryIndex + 3),
    delta: (entryIndex % 2 === 0 ? 1 : -1) * (leagueIndex * 3 + entry.rank + 7),
  }));
}

function toTrend(points: typeof mockPointsOverTime, leagueIndex: number, step: number): DashboardTrendPoint[] {
  return points.map((point, pointIndex) => ({
    label: `W${pointIndex + 1}`,
    value: point.points + leagueIndex * step + pointIndex * 6,
  }));
}

function toTeamValueTrend(leagueIndex: number): DashboardTrendPoint[] {
  return mockTeamValueOverTime.map((point, pointIndex) => ({
    label: `W${pointIndex + 1}`,
    value: point.value + leagueIndex * 140 + (pointIndex % 3 === 0 ? 120 : -40),
  }));
}

function toComparison(leagueIndex: number): DashboardComparisonMetric[] {
  return mockLeagueComparison.map((metric, metricIndex) => {
    const format =
      metric.name === "Team Value" ? "currency" : metric.name === "Consistency" ? "percent" : "number";

    return {
      label: metric.name === "Consistency" ? "Consistency Score" : metric.name,
      yourTeam: metric.you + leagueIndex * (metricIndex === 1 ? 150 : 32),
      leagueAverage: metric.leagueAverage + leagueIndex * (metricIndex === 1 ? 120 : 24),
      topTeam: metric.topTeam + leagueIndex * (metricIndex === 1 ? 190 : 40),
      format,
    };
  });
}

function toProjectedRank(leagueIndex: number): DashboardProjectedRank {
  return {
    current: Math.max(2, mockProjectedRank.current + (leagueIndex % 2)),
    projected: Math.max(1, mockProjectedRank.projected + (leagueIndex % 2)),
    confidence: Math.max(62, mockProjectedRank.confidence - leagueIndex * 3),
  };
}

function toUpcomingEvents(leagueIndex: number): DashboardUpcomingEvent[] {
  const impacts: DashboardUpcomingEvent["impact"][] = ["High", "Medium"];

  return mockUpcomingEvents.map((event, eventIndex) => ({
    id: event.id,
    course: event.course,
    name: event.name,
    daysUntil: Math.max(1, event.daysUntil + leagueIndex + eventIndex),
    impact: impacts[eventIndex % impacts.length],
  }));
}

export const ANALYTICS_API = {
  async getDashboardLeagues(): Promise<League[]> {
    return mockLeagues.filter((league) => league.status === "active");
  },

  async getDashboardSnapshot(leagueId: string): Promise<DashboardSnapshot> {
    const leagueIndex = getLeagueIndex(leagueId);
    const stats = toStatList(leagueIndex);

    return {
      leagueId,
      stats,
      leaderboard: toLeaderboard(leagueIndex, stats),
      pointsTrend: toTrend(mockPointsOverTime, leagueIndex, 12),
      teamValueTrend: toTeamValueTrend(leagueIndex),
      comparison: toComparison(leagueIndex),
      projectedRank: toProjectedRank(leagueIndex),
      upcomingEvents: toUpcomingEvents(leagueIndex),
      calendarMonth: DASHBOARD_CALENDAR_MONTH,
      calendarDays: [...DASHBOARD_CALENDAR_DAYS],
    };
  },
};
