"use client";

import { cn } from "@/app/leagues/components/ui/cn";
import { useDashboardState } from "@/lib/features/analytics";

import { ComparisonCard } from "./comparison-card";
import { LeaderboardCard } from "./leaderboard-card";
import { StatCard } from "./stat-card";
import { TrendCard } from "./trend-card";

export function DashboardPageView() {
  const { isLoading, error, leagues, selectedLeagueId, setSelectedLeagueId, snapshot } =
    useDashboardState();

  const progressStat = useMemo(
    () => snapshot?.stats.find((s) => s.id === "progress")?.value ?? 0,
    [snapshot],
  );

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading && !snapshot) {
    return (
      <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-[#f5f3ef]">
        <div className="flex items-center gap-3 rounded-full border border-[#ddd5c6] bg-white px-5 py-3 shadow-sm">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
          <span className="text-sm text-slate-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-[#f5f3ef]">
        <div className="rounded-2xl border border-rose-200 bg-white px-8 py-8 text-center shadow-sm">
          <p className="text-base font-medium text-rose-600">{error}</p>
        </div>
      </div>
    );
  }

  // ── No leagues ─────────────────────────────────────────────────────────────
  if (!isLoading && leagues.length === 0) {
    return (
      <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-[#f5f3ef]">
        <div className="rounded-2xl border border-[#ddd5c6] bg-white px-10 py-10 text-center shadow-sm">
          <p className="text-xl font-light text-slate-700">No active leagues</p>
          <p className="mt-2 text-sm text-slate-500">
            Join a league to see your dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (!snapshot) return null;

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#f5f3ef]">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="space-y-5">
          <div className="rounded-[20px] border border-[#e2ddd6] bg-white px-5 py-4 shadow-[0_2px_12px_rgba(15,23,42,0.07)]">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              League
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {leagues.map((league) => (
                <button
                  key={league.id}
                  type="button"
                  onClick={() => setSelectedLeagueId(league.id)}
                  className={cn(
                    "rounded-lg border px-4 py-1.5 text-sm font-medium transition-colors",
                    league.id === selectedLeagueId
                      ? "border-slate-700 bg-slate-700 text-white"
                      : "border-[#ddd5c6] bg-white text-slate-600 hover:bg-slate-50",
                  )}
                >
                  {league.name}
                </button>
              ))}
              {isLoading ? (
                <div className="h-4 w-4 animate-spin self-center rounded-full border-2 border-sky-500 border-t-transparent" />
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {snapshot.stats.map((stat) => (
              <StatCard key={stat.id} stat={stat} />
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <LeaderboardCard
              entries={snapshot.leaderboard}
              leagueId={snapshot.leagueId}
              title="League Leaderboard"
            />
            <LeaderboardCard
              entries={snapshot.profileLeaderboard}
              leagueId={snapshot.leagueId}
              destination="profile"
              title="Profile Leaderboard"
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,1fr)]">
            <TrendCard title="Points Over Time" points={snapshot.pointsTrend} />
            <ComparisonCard metrics={snapshot.comparison} />
          </div>

          <div className="grid gap-5 xl:grid-cols-1">
            <TrendCard title="Team Value Over Time" points={snapshot.teamValueTrend} currency />
          </div>
        </div>
      </div>
    </div>
  );
}
