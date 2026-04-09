import { readLeaguesAuthSession } from "@/lib/features/leagues/api";
import type {
  CalendarDay,
  ComparisonMetric,
  DashboardSnapshot,
  DashboardStat,
  LeaderboardEntry,
  ProjectedRank,
  TrendPoint,
  UpcomingEvent,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:5001";

type JsonRecord = Record<string, unknown>;

function authHeaders(): Headers {
  const session = readLeaguesAuthSession();
  const h = new Headers({ "Content-Type": "application/json" });
  if (session?.token) h.set("Authorization", `Bearer ${session.token}`);
  return h;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, { headers: authHeaders() });
  const text = await res.text();
  const body = text ? (JSON.parse(text) as T & { error?: string }) : ({} as T & { error?: string });
  if (!res.ok) throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  return body;
}

function num(v: unknown, fallback = 0): number {
  const n = parseFloat(String(v ?? fallback));
  return Number.isFinite(n) ? n : fallback;
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

function daysUntil(dateStr: unknown): number {
  if (!dateStr) return 0;
  const d = new Date(String(dateStr));
  return Math.max(0, Math.ceil((d.getTime() - Date.now()) / 86_400_000));
}

function impactFromDays(days: number): UpcomingEvent["impact"] {
  if (days <= 3) return "High";
  if (days <= 7) return "Medium";
  return "Low";
}

function initialsFromName(name: string) {
  return (
    name
      .split(" ")
      .map((segment) => segment[0] ?? "")
      .join("")
      .toUpperCase()
      .slice(0, 2) || "NA"
  );
}

function seededValue(seed: string, offset: number, min: number, max: number) {
  const total = Array.from(`${seed}:${offset}`).reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0,
  );
  return min + (total % (max - min + 1));
}

function buildCalendar(upcomingEvents: JsonRecord[]): { month: string; days: CalendarDay[] } {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = now.getDate();

  const highlighted = new Set<number>();
  for (const ev of upcomingEvents) {
    if (!ev.due_date) continue;
    const d = new Date(String(ev.due_date));
    if (d.getFullYear() === year && d.getMonth() === month) {
      highlighted.add(d.getDate());
    }
  }

  const days: CalendarDay[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    days.push({ day: d, highlighted: highlighted.has(d), muted: d !== today && !highlighted.has(d) });
  }

  const label = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  return { month: label, days };
}

function leagueProgress(startDate: string, endDate: string): number {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const now = Date.now();
  if (!start || !end || end <= start) return 0;
  return Math.min(100, Math.max(0, Math.round(((now - start) / (end - start)) * 100)));
}

function buildFallbackSnapshot(
  leagueId: string,
  leagueName: string,
  currentUserId: string,
  currentUserName: string,
): DashboardSnapshot {
  const mockNames = ["Curve Crushers", "Dean's List", "Quiz Masters"];
  const leaderboard = [
    {
      rank: 0,
      name: `${currentUserName.split(" ")[0] || "My"} Team`,
      initials: initialsFromName(currentUserName),
      teamId: `team-${leagueId}-me`,
      ownerId: currentUserId,
      totalPoints: seededValue(leagueId, 1, 980, 1180),
      delta: seededValue(leagueId, 2, -8, 18),
      isMe: true,
    },
    ...mockNames.map((name, index) => ({
      rank: 0,
      name,
      initials: initialsFromName(name),
      teamId: `team-${leagueId}-${index + 1}`,
      ownerId: `mock-${leagueId}-${index + 1}`,
      totalPoints: seededValue(leagueId, index + 3, 930, 1210),
      delta: seededValue(leagueId, index + 7, -10, 16),
      isMe: false,
    })),
  ]
    .sort((left, right) => right.totalPoints - left.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));

  const myEntry = leaderboard.find((entry) => entry.isMe) ?? leaderboard[0];
  const pointValues = leaderboard.map((entry) => entry.totalPoints);
  const avgPoints = Math.round(pointValues.reduce((sum, value) => sum + value, 0) / pointValues.length);
  const topPoints = Math.max(...pointValues);
  const teamValue = seededValue(leagueId, 11, 720, 920);
  const budgetLeft = seededValue(leagueId, 12, 160, 340);
  const avgScore = seededValue(leagueId, 13, 72, 94);

  return {
    leagueId,
    leagueName,
    stats: [
      { id: "rank", label: "League Rank", value: myEntry.rank, format: "rank" },
      { id: "points", label: "Total Points", value: myEntry.totalPoints, format: "number" },
      { id: "value", label: "Team Value", value: teamValue, format: "currency" },
      {
        id: "progress",
        label: "League Progress",
        value: seededValue(leagueId, 14, 35, 82),
        format: "percent",
      },
    ],
    leaderboard,
    pointsTrend: [
      { label: "W1", value: Math.round(myEntry.totalPoints * 0.27) },
      { label: "W2", value: Math.round(myEntry.totalPoints * 0.54) },
      { label: "W3", value: Math.round(myEntry.totalPoints * 0.78) },
      { label: "W4", value: myEntry.totalPoints },
    ],
    teamValueTrend: [
      { label: "W1", value: Math.round(teamValue * 0.83) },
      { label: "W2", value: Math.round(teamValue * 0.9) },
      { label: "W3", value: Math.round(teamValue * 0.96) },
      { label: "W4", value: teamValue },
    ],
    comparison: [
      {
        label: "Total Points",
        myTeam: myEntry.totalPoints,
        leagueAverage: avgPoints,
        topTeam: topPoints,
        format: "number",
      },
      {
        label: "Budget Left",
        myTeam: budgetLeft,
        leagueAverage: Math.round(budgetLeft * 0.88),
        topTeam: Math.round(budgetLeft * 1.12),
        format: "currency",
      },
      {
        label: "Avg Score",
        myTeam: avgScore,
        leagueAverage: avgScore - 6,
        topTeam: avgScore + 4,
        format: "number",
      },
    ],
    projectedRank: {
      current: myEntry.rank,
      projected: Math.max(1, myEntry.rank - 1),
      confidence: seededValue(leagueId, 15, 61, 86),
    },
    upcomingEvents: [
      { id: 1, name: "Weekly quiz", component: "quiz", daysUntil: 2, impact: "High" },
      { id: 2, name: "Assignment check-in", component: "assignment", daysUntil: 5, impact: "Medium" },
      { id: 3, name: "Project milestone", component: "project", daysUntil: 8, impact: "Low" },
    ],
    calendarMonth: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    calendarDays: Array.from({ length: 30 }, (_, index) => ({
      day: index + 1,
      highlighted: [4, 11, 18, 25].includes(index + 1),
      muted: ![4, 11, 18, 25].includes(index + 1),
    })),
  };
}

export const ANALYTICS_API = {
  async getMyLeagues(): Promise<{ id: string; name: string }[]> {
    const payload = await get<{ leagues: JsonRecord[] }>("/api/v1/leagues");
    return payload.leagues
      .filter(
        (l) =>
          /^\d+$/.test(String(l.id)) &&
          typeof l.my_role === "string" &&
          l.my_status === "active",
      )
      .map((l) => ({ id: String(l.id), name: str(l.name, "League") }));
  },

  async getSnapshot(leagueId: string, currentUserId: string): Promise<DashboardSnapshot> {
    const session = readLeaguesAuthSession();
    const [dash, leaderboard, pointsOverTime, teamValue, comparison, projections, events] =
      await Promise.all([
        // Router mounted at /analytics, sub-paths are relative to that mount point
        // /dashboard           → /api/v1/leagues/:id/analytics/dashboard
        // /leaderboard         → /api/v1/leagues/:id/analytics/leaderboard
        // /analytics/...       → /api/v1/leagues/:id/analytics/analytics/...
        // /events/upcoming     → /api/v1/leagues/:id/analytics/events/upcoming
        get<{ league: JsonRecord; leaderboard: JsonRecord[]; upcoming_events: JsonRecord[]; my_team: JsonRecord | null }>(
          `/api/v1/leagues/${leagueId}/analytics/dashboard`,
        ),
        get<{ leaderboard: JsonRecord[] }>(`/api/v1/leagues/${leagueId}/analytics/leaderboard`),
        get<{ series: JsonRecord[] }>(`/api/v1/leagues/${leagueId}/analytics/analytics/points-over-time?interval=week`),
        get<{ baselines: JsonRecord[]; snapshots: JsonRecord[] }>(
          `/api/v1/leagues/${leagueId}/analytics/analytics/team-value-over-time?interval=week`,
        ),
        get<{ comparison: JsonRecord[] }>(`/api/v1/leagues/${leagueId}/analytics/analytics/comparison`),
        get<{ projections: JsonRecord[] }>(`/api/v1/leagues/${leagueId}/analytics/analytics/projections`),
        get<{ events: JsonRecord[] }>(`/api/v1/leagues/${leagueId}/analytics/events/upcoming?limit=5`),
      ]);

    const league = dash.league;
    const myTeam = dash.my_team;
    const myTeamId = myTeam ? String(myTeam.id) : "";
    const leagueName = str(league.name, "League");
    const currentUserName = session?.user.displayName ?? session?.user.username ?? "My Team";

    // Stats
    const fullBoard = leaderboard.leaderboard;
    if (fullBoard.length === 0 || !myTeam) {
      return buildFallbackSnapshot(leagueId, leagueName, currentUserId, currentUserName);
    }

    const myEntry = fullBoard.find((r) => String(r.owner_id) === currentUserId);
    const myRank = myEntry ? parseInt(String(myEntry.rank ?? 1)) : fullBoard.length + 1;
    const myPoints = myEntry ? num(myEntry.total_points) : 0;
    const budgetRemaining = myTeam ? num(myTeam.budget_remaining) : 0;
    const budgetLimit = num(league.budget_limit);
    const teamValue_ = budgetLimit > 0 ? budgetLimit - budgetRemaining : budgetRemaining;
    const progress = leagueProgress(str(league.start_date), str(league.end_date));

    const stats: DashboardStat[] = [
      { id: "rank", label: "League Rank", value: myRank, format: "rank" },
      { id: "points", label: "Total Points", value: Math.round(myPoints), format: "number" },
      { id: "value", label: "Team Value", value: teamValue_, format: "currency" },
      { id: "progress", label: "League Progress", value: progress, format: "percent" },
    ];

    // Leaderboard
    // Build map of team_id → last-period points_in_period for delta
    const lastPeriodByTeam = new Map<string, number>();
    const allSeries = pointsOverTime.series;
    for (const row of allSeries) {
      lastPeriodByTeam.set(String(row.team_id), num(row.points_in_period));
    }

    const leaderboardEntries: LeaderboardEntry[] = fullBoard.map((r) => {
      const displayName = str(r.name, "Team");
      const initials = displayName
        .split(" ")
        .map((w: string) => w[0] ?? "")
        .join("")
        .toUpperCase()
        .slice(0, 2) || "??";
      return {
        rank: parseInt(String(r.rank ?? 1)),
        name: displayName,
        initials,
        teamId: String(r.id ?? ""),
        ownerId: String(r.owner_id ?? ""),
        totalPoints: num(r.total_points),
        delta: lastPeriodByTeam.get(String(r.id)) ?? 0,
        isMe: String(r.owner_id) === currentUserId,
      };
    });

    // Points over time
    const mySeries = pointsOverTime.series.filter((r) => String(r.team_id) === myTeamId);
    const pointsTrend: TrendPoint[] = mySeries.length > 0
      ? mySeries.map((r, i) => ({ label: `W${i + 1}`, value: num(r.cumulative_points) }))
      : [{ label: "W1", value: myPoints }];

    // Team value over time
    const myBaseline = teamValue.baselines.find((r) => String(r.team_id) === myTeamId);
    const draftValue = myBaseline ? num(myBaseline.draft_value) : 0;
    const mySnapshots = teamValue.snapshots.filter((r) => String(r.team_id) === myTeamId);
    const teamValueTrend: TrendPoint[] = mySnapshots.length > 0
      ? mySnapshots.map((r, i) => ({ label: `W${i + 1}`, value: draftValue + num(r.player_value_sum) }))
      : [{ label: "W1", value: draftValue > 0 ? draftValue : teamValue_ }];

    // Comparison
    const allTeams = comparison.comparison;
    const myTeamRow = allTeams.find((r) => String(r.id) === myTeamId) ?? allTeams[0];
    const avg = (key: string) =>
      allTeams.length ? allTeams.reduce((s, r) => s + num(r[key]), 0) / allTeams.length : 0;
    const max = (key: string) =>
      allTeams.length ? Math.max(...allTeams.map((r) => num(r[key]))) : 0;

    const comparisonMetrics: ComparisonMetric[] = [
      {
        label: "Total Points",
        myTeam: myTeamRow ? num(myTeamRow.total_points) : myPoints,
        leagueAverage: Math.round(avg("total_points")),
        topTeam: max("total_points"),
        format: "number",
      },
      {
        label: "Budget Left",
        myTeam: myTeamRow ? num(myTeamRow.budget_remaining) : budgetRemaining,
        leagueAverage: Math.round(avg("budget_remaining")),
        topTeam: max("budget_remaining"),
        format: "currency",
      },
      {
        label: "Avg Score",
        myTeam: parseFloat(num(myTeamRow?.avg_points_per_score).toFixed(1)),
        leagueAverage: parseFloat(avg("avg_points_per_score").toFixed(1)),
        topTeam: parseFloat(max("avg_points_per_score").toFixed(1)),
        format: "number",
      },
    ];

    // Projections
    const projs = projections.projections;
    const myProjIdx = projs.findIndex((p) => String(p.team_id) === myTeamId);
    const projectedRank: ProjectedRank = {
      current: myRank,
      projected: myProjIdx >= 0 ? myProjIdx + 1 : myRank,
      confidence: myProjIdx >= 0 && num(projs[myProjIdx]?.points_per_day) > 0 ? 74 : 52,
    };

    // Upcoming events
    const upcomingEvents: UpcomingEvent[] = events.events.slice(0, 4).map((e, i) => {
      const days = daysUntil(e.due_date);
      return {
        id: i + 1,
        name: str(e.name, "Assignment"),
        component: str(e.component, "assignment"),
        daysUntil: days,
        impact: impactFromDays(days),
      };
    });

    // Calendar
    const { month, days: calendarDays } = buildCalendar(events.events);

    return {
      leagueId,
      leagueName,
      stats,
      leaderboard: leaderboardEntries,
      pointsTrend,
      teamValueTrend,
      comparison: comparisonMetrics,
      projectedRank,
      upcomingEvents,
      calendarMonth: month,
      calendarDays,
    };
  },
};
