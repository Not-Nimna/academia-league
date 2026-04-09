"use client";

import Link from "next/link";
import { Crown, Medal } from "lucide-react";

import { Card, CardContent, CardHeader } from "@/app/leagues/components/ui/card";
import { cn } from "@/app/leagues/components/ui/cn";
import type { LeaderboardEntry } from "@/lib/features/analytics";

function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="h-4 w-4 text-amber-500" />;
  if (rank === 2) return <Medal className="h-4 w-4 text-slate-400" />;
  return <span className="text-sm font-medium text-slate-400">{rank}</span>;
}

export function LeaderboardCard({
  entries,
  leagueId,
}: Readonly<{
  entries: LeaderboardEntry[];
  leagueId: string;
}>) {
  return (
    <Card className="rounded-[20px] border-[#e2ddd6] bg-white py-0 shadow-[0_2px_12px_rgba(15,23,42,0.07)]">
      <CardHeader className="px-5 py-4">
        <div className="flex items-center justify-between">
          <p className="text-[1.1rem] font-semibold text-slate-800">League Leaderboard</p>
          <button type="button" className="text-sm font-medium text-sky-600 hover:text-sky-700">
            View All &rsaquo;
          </button>
        </div>
      </CardHeader>
      <CardContent className="px-3 pb-4">
        <div className="space-y-0.5">
          {entries.map((entry) => (
            <Link
              key={entry.ownerId}
              href={{
                pathname: `/teams/${entry.ownerId}`,
                query: {
                  leagueId,
                  teamId: entry.teamId,
                  teamName: entry.name,
                  rank: entry.rank,
                  points: entry.totalPoints,
                },
              }}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
                entry.isMe ? "bg-sky-50" : "hover:bg-slate-50/60",
              )}
            >
              {/* Rank icon */}
              <div className="flex h-7 w-7 shrink-0 items-center justify-center">
                <RankIcon rank={entry.rank} />
              </div>

              {/* Avatar */}
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  entry.isMe
                    ? "bg-sky-500 text-white"
                    : "bg-slate-200 text-slate-600",
                )}
              >
                {entry.initials}
              </div>

              {/* Name */}
              <div className="min-w-0 flex-1">
                <p className={cn("truncate text-sm font-semibold", entry.isMe ? "text-sky-700" : "text-slate-800")}>
                  {entry.name}
                  {entry.isMe && (
                    <span className="ml-1.5 text-xs font-medium text-sky-500">(You)</span>
                  )}
                </p>
              </div>

              {/* Points + delta */}
              <div className="text-right">
                <p className="text-sm font-bold text-slate-800">
                  {entry.totalPoints.toLocaleString()}
                </p>
                {entry.delta !== 0 && (
                  <p
                    className={cn(
                      "text-xs font-semibold leading-tight",
                      entry.delta > 0 ? "text-amber-500" : "text-rose-500",
                    )}
                  >
                    {entry.delta > 0 ? `+${Math.round(entry.delta)}` : Math.round(entry.delta)}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
