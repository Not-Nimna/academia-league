"use client";

import { useMemo } from "react";

import { DashboardCalendarCard } from "./dashboard-calendar-card";
import { DashboardComparisonCard } from "./dashboard-comparison-card";
import { DashboardLeaderboardCard } from "./dashboard-leaderboard-card";
import { DashboardMetricsGrid } from "./dashboard-metrics-grid";
import { DashboardProjectedRankCard } from "./dashboard-projected-rank-card";
import { DashboardTrendCard } from "./dashboard-trend-card";
import { DashboardUpcomingEventsCard } from "./dashboard-upcoming-events-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/leagues/components/ui/select";
import { useDashboardState } from "@/lib/features/analytics";

export function DashboardPageView() {
  const { isLoading, leagues, selectedLeague, selectedLeagueId, setSelectedLeagueId, snapshot } =
    useDashboardState();

  const progressStat = useMemo(
    () => snapshot?.stats.find((stat) => stat.id === "progress")?.value ?? 0,
    [snapshot],
  );

  if (isLoading && !snapshot) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-center px-4 py-24 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 rounded-full border border-[#ddd5c6] bg-white/92 px-5 py-3 shadow-sm">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
            <span className="text-sm font-medium text-slate-600">Loading dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!snapshot || !selectedLeague) {
    return null;
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <div className="space-y-6">
            <section className="rounded-[28px] border border-[#ddd5c6] bg-white/88 p-5 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">
                League
              </p>
              <div className="mt-4">
                <Select value={selectedLeagueId} onValueChange={setSelectedLeagueId}>
                  <SelectTrigger className="h-14 rounded-[18px] border-[#d3c9b8] bg-white px-5 text-xl font-medium text-slate-800 shadow-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {leagues.map((league) => (
                      <SelectItem key={league.id} value={league.id}>
                        {league.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </section>

            <DashboardLeaderboardCard entries={snapshot.leaderboard} />

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-1">
              <DashboardProjectedRankCard projectedRank={snapshot.projectedRank} />
              <DashboardUpcomingEventsCard events={snapshot.upcomingEvents} />
            </div>
          </div>

          <div className="space-y-6">
            <DashboardMetricsGrid stats={snapshot.stats} />

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.9fr)]">
              <DashboardTrendCard points={snapshot.pointsTrend} title="Points Over Time" />
              <DashboardComparisonCard metrics={snapshot.comparison} />
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.7fr)]">
              <DashboardTrendCard
                format="currency"
                points={snapshot.teamValueTrend}
                title="Team Value Over Time"
              />
              <DashboardCalendarCard
                days={snapshot.calendarDays}
                month={snapshot.calendarMonth}
                progress={progressStat}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
