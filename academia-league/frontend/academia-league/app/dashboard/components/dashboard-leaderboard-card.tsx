"use client";

import Link from "next/link";
import { Crown } from "lucide-react";

import { Badge } from "@/app/leagues/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import { cn } from "@/app/leagues/components/ui/cn";
import type { DashboardLeaderboardEntry } from "@/lib/features/analytics";

function formatDelta(delta: number) {
  return `${delta > 0 ? "+" : ""}${delta}`;
}

export function DashboardLeaderboardCard({
  entries,
}: Readonly<{
  entries: DashboardLeaderboardEntry[];
}>) {
  return (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/94 py-0 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.26)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="text-[1.65rem] tracking-[-0.04em] text-slate-900">
            League Leaderboard
          </CardTitle>
          <button className="text-sm font-semibold text-sky-600 transition hover:text-sky-700" type="button">
            View all
          </button>
        </div>
      </CardHeader>
      <CardContent className="px-5 py-4">
        <div className="space-y-2">
          {entries.map((entry) => (
            <Link
              key={`${entry.rank}-${entry.name}`}
              href={`/teams/players/${entry.userId}`}
              className={cn(
                "flex items-center justify-between rounded-[20px] px-4 py-3 transition hover:bg-slate-50",
                entry.isCurrentUser ? "bg-sky-50 ring-1 ring-sky-100 hover:bg-sky-50" : "bg-transparent",
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center text-slate-400">
                  {entry.rank <= 3 ? (
                    <Crown className={cn("h-4 w-4", entry.rank === 1 ? "text-amber-500" : "text-slate-300")} />
                  ) : (
                    <span className="text-sm font-medium">{entry.rank}</span>
                  )}
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600">
                  {entry.avatarInitials}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-base font-semibold text-slate-800">
                      {entry.name}
                    </p>
                    {entry.isCurrentUser ? (
                      <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100">
                        You
                      </Badge>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <p className="text-[1.1rem] font-semibold text-slate-800">
                  {entry.points.toLocaleString()}
                </p>
                <p
                  className={cn(
                    "text-sm font-semibold",
                    entry.delta >= 0 ? "text-amber-500" : "text-rose-500",
                  )}
                >
                  {formatDelta(entry.delta)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
