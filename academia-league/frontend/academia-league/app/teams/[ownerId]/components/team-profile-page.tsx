"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Users } from "lucide-react";

import { Badge } from "@/app/leagues/components/ui/badge";
import { RosterTab } from "@/app/teams/components/roster-tab";
import { LEAGUES_API } from "@/lib/features/leagues/api";
import type { League } from "@/lib/features/leagues/types";
import { getTeamById, type BackendTeamRecord } from "@/lib/features/teams/api";

export function TeamProfilePage({
  ownerId,
  leagueId,
  teamId,
  teamName,
}: Readonly<{
  ownerId: string;
  leagueId: string;
  teamId: string;
  teamName: string;
  }>) {
  const [liveLeague, setLiveLeague] = useState<League | null>(null);
  const [liveTeam, setLiveTeam] = useState<BackendTeamRecord | null>(null);
  const [liveTeamDetails, setLiveTeamDetails] = useState<BackendTeamRecord | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!leagueId) {
      return () => {
        cancelled = true;
      };
    }

    const loadLiveData = async () => {
      try {
        const [nextLeague, nextTeams, nextTeamDetails] = await Promise.all([
          LEAGUES_API.getLeagueById(leagueId),
          LEAGUES_API.getLeagueTeams(leagueId),
          teamId ? getTeamById(teamId) : Promise.resolve(null),
        ]);

        if (cancelled) {
          return;
        }

        setLiveLeague(nextLeague);
        setLiveTeam(
          nextTeams.find((team) => String(team.id) === teamId)
            ?? nextTeamDetails
            ?? null,
        );
        setLiveTeamDetails(nextTeamDetails);
      } catch {
        if (!cancelled) {
          setLiveLeague(null);
          setLiveTeam(null);
          setLiveTeamDetails(null);
        }
      }
    };

    void loadLiveData();
    const refreshInterval = window.setInterval(() => {
      void loadLiveData();
    }, 15000);

    return () => {
      cancelled = true;
      window.clearInterval(refreshInterval);
    };
  }, [leagueId, ownerId, teamId]);

  const budgetRemaining = Number(liveTeamDetails?.budget_remaining ?? liveTeam?.budget_remaining ?? 0);
  const members = Number(liveTeamDetails?.player_count ?? 0);

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-[28px] border border-[#ddd5c6] bg-white/92 px-6 py-6 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)] sm:px-8">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="space-y-4">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 text-sm font-medium text-sky-600 transition hover:text-sky-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to dashboard
              </Link>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Team Roster
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                  {teamName}
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Read-only roster view for {liveLeague?.name ?? "this league"}.
                </p>
              </div>
            </div>

          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Badge className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600 hover:bg-slate-100">
              <Users className="mr-2 h-4 w-4" />
              {members} members
            </Badge>
            <Badge className="rounded-full bg-sky-100 px-3 py-1 text-sm text-sky-700 hover:bg-sky-100">
              Budget remaining: {budgetRemaining.toLocaleString()}
            </Badge>
          </div>
        </div>

        <RosterTab
          key={`${leagueId}:${teamId}`}
          leagueId={leagueId}
          teamId={teamId}
          canManage={false}
          courseTags={liveLeague?.courseTags}
        />
      </div>
    </div>
  );
}
