"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Trophy, Users } from "lucide-react";

import { Badge } from "@/app/leagues/components/ui/badge";
import { TeamAnalyticsTab } from "@/app/teams/components/team-analytics-tab";
import { TeamPageTabs } from "@/app/teams/components/team-page-tabs";
import { GradeSubmissionsTab } from "@/app/teams/components/grade-submissions-tab";
import { RosterTab } from "@/app/teams/components/roster-tab";
import type { TeamTabId } from "@/lib/features/teams/types";

const profileTabs: { id: TeamTabId; label: string }[] = [
  { id: "roster", label: "Roster" },
  { id: "submissions", label: "Grade Submissions" },
  { id: "analytics", label: "Team Analytics" },
];

export function TeamProfilePage({
  ownerId,
  leagueId,
  points,
  rank,
  teamId,
  teamName,
}: Readonly<{
  ownerId: string;
  leagueId: string;
  points: number;
  rank: number;
  teamId: string;
  teamName: string;
}>) {
  const [activeTab, setActiveTab] = useState<TeamTabId>("roster");

  const summary = useMemo(() => {
    const seed = Array.from(`${ownerId}:${teamId}:${leagueId}`).reduce(
      (sum, char) => sum + char.charCodeAt(0),
      0,
    );

    return {
      members: 5 + (seed % 4),
      budgetUsed: 68 + (seed % 19),
      form: ["Steady", "Climbing", "Hot streak"][seed % 3],
    };
  }, [leagueId, ownerId, teamId]);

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
                  Team Profile
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-slate-950">
                  {teamName}
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  League {leagueId} team profile with roster, submissions, and analytics.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[20px] border border-[#ddd5c6] bg-slate-50/80 px-4 py-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Rank
                </p>
                <p className="mt-2 text-3xl font-light tracking-[-0.05em] text-slate-800">
                  #{rank}
                </p>
              </div>
              <div className="rounded-[20px] border border-[#ddd5c6] bg-slate-50/80 px-4 py-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Points
                </p>
                <p className="mt-2 text-3xl font-light tracking-[-0.05em] text-sky-600">
                  {points.toLocaleString()}
                </p>
              </div>
              <div className="rounded-[20px] border border-[#ddd5c6] bg-slate-50/80 px-4 py-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Team Form
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-800">{summary.form}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Badge className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600 hover:bg-slate-100">
              <Users className="mr-2 h-4 w-4" />
              {summary.members} members
            </Badge>
            <Badge className="rounded-full bg-sky-100 px-3 py-1 text-sm text-sky-700 hover:bg-sky-100">
              <Trophy className="mr-2 h-4 w-4" />
              {summary.budgetUsed}% budget used
            </Badge>
          </div>
        </div>

        <TeamPageTabs
          activeTab={activeTab}
          onTabChange={(value) => setActiveTab(value as TeamTabId)}
          tabs={profileTabs.map((tab) => ({
            value: tab.id,
            label: tab.label,
            content:
              tab.id === "roster" ? (
                <RosterTab key={leagueId} leagueId={leagueId} />
              ) : tab.id === "submissions" ? (
                <GradeSubmissionsTab />
              ) : (
                <TeamAnalyticsTab />
              ),
          }))}
        />
      </div>
    </div>
  );
}
