"use client";

import { useSearchParams } from "next/navigation";
import { useRosterPlayerDetail } from "@/lib/features/roster/hooks";

import { PlayerAssessmentsCard } from "./player-assessments-card";
import { PlayerDetailHeader } from "./player-detail-header";
import { PlayerRecentChangesCard } from "./player-recent-changes-card";
import { PlayerStatsGrid } from "./player-stats-grid";

export function PlayerDetailPageView({
  userId,
}: Readonly<{
  userId: string;
}>) {
  const searchParams = useSearchParams();
  const leagueId = searchParams.get("leagueId");
  const { isLoading, snapshot } = useRosterPlayerDetail(userId, leagueId);

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-center px-4 py-24 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 rounded-full border border-[#ddd5c6] bg-white/92 px-5 py-3 shadow-sm">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
            <span className="text-sm font-medium text-slate-600">Loading player profile...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-[28px] border border-[#ddd5c6] bg-white/92 px-6 py-12 text-center text-slate-500 shadow-sm">
            Player profile not found.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <PlayerDetailHeader snapshot={snapshot} />
        <PlayerStatsGrid stats={snapshot.stats} />
        <PlayerRecentChangesCard changes={snapshot.recentChanges} />
        <PlayerAssessmentsCard assessments={snapshot.assessments} />
      </div>
    </div>
  );
}
