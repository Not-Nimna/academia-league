"use client";

import { useMemo } from "react";

import { cn } from "@/app/leagues/components/ui/cn";
import { useDashboardState } from "@/lib/features/analytics";

import { CalendarCard } from "./calendar-card";
import { ComparisonCard } from "./comparison-card";
import { LeaderboardCard } from "./leaderboard-card";
import { ProjectedRankCard } from "./projected-rank-card";
import { StatCard } from "./stat-card";
import { TrendCard } from "./trend-card";
import { UpcomingEventsCard } from "./upcoming-events-card";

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
          <span className="text-sm text-slate-600">Loading dashboard…</span>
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
          <p className="mt-2 text-sm text-slate-500">Join or create a league to see your dashboard.</p>
        </div>
      </div>
    );
  }

  if (!snapshot) return null;

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#f5f3ef]">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">

        {/* ── Top layout: League panel | Stat cards ── */}
        <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">

          {/* Left column */}
          <div className="space-y-5">

            {/* League selector */}
            <div className="rounded-[20px] border border-[#e2ddd6] bg-white px-5 py-4 shadow-[0_2px_12px_rgba(15,23,42,0.07)]">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">League</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {leagues.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setSelectedLeagueId(l.id)}
                    className={cn(
                      "rounded-lg border px-4 py-1.5 text-sm font-medium transition-colors",
                      l.id === selectedLeagueId
                        ? "border-slate-700 bg-slate-700 text-white"
                        : "border-[#ddd5c6] bg-white text-slate-600 hover:bg-slate-50",
                    )}
                  >
                    {l.name}
                  </button>
                ))}
                {isLoading && (
                  <div className="h-4 w-4 animate-spin self-center rounded-full border-2 border-sky-500 border-t-transparent" />
                )}
              </div>
            </div>

            {/* Leaderboard */}
            <LeaderboardCard entries={snapshot.leaderboard} />

            {/* Projected rank + upcoming events side by side on md, stacked on xl */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
              <ProjectedRankCard projectedRank={snapshot.projectedRank} />
              <UpcomingEventsCard events={snapshot.upcomingEvents} />
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5">

            {/* 4 stat cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {snapshot.stats.map((stat) => (
                <StatCard key={stat.id} stat={stat} />
              ))}
            </div>

            {/* Points Over Time + League Comparison */}
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,1fr)]">
              <TrendCard title="Points Over Time" points={snapshot.pointsTrend} />
              <ComparisonCard metrics={snapshot.comparison} />
            </div>

            {/* Team Value + Calendar */}
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
              <TrendCard title="Team Value Over Time" points={snapshot.teamValueTrend} currency />
              <CalendarCard
                month={snapshot.calendarMonth}
                days={snapshot.calendarDays}
                progress={progressStat}
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
