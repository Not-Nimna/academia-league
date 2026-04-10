"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Crown, Medal } from "lucide-react";

import { Badge } from "@/app/leagues/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/app/leagues/components/ui/card";
import { cn } from "@/app/leagues/components/ui/cn";
import type { LeaderboardEntry } from "@/lib/features/analytics";
import { PROFILE_ROUTES } from "@/lib/features/profile/constants";

function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="h-4 w-4 text-amber-500" />;
  if (rank === 2) return <Medal className="h-4 w-4 text-slate-400" />;
  return <span className="text-sm font-medium text-slate-400">{rank}</span>;
}

export function LeaderboardCard({
  entries,
  leagueId,
  title,
  destination = "team",
}: Readonly<{
  entries: LeaderboardEntry[];
  leagueId: string;
  title: string;
  destination?: "team" | "profile";
}>) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const returnTo =
    pathname +
    (searchParams.toString() ? `?${searchParams.toString()}` : "");

  return (
    <Card className="rounded-[20px] border-[#e2ddd6] bg-white py-0 shadow-[0_2px_12px_rgba(15,23,42,0.07)]">
      <CardHeader className="px-5 py-4">
        <div className="flex items-center justify-between">
          <p className="text-[1.1rem] font-semibold text-slate-800">{title}</p>
          <span className="text-sm text-slate-400">{entries.length} entries</span>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <div className="mb-3 hidden items-center px-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-slate-400 sm:grid sm:grid-cols-[48px_minmax(0,1fr)_110px]">
          <span>Rank</span>
          <span>{destination === "profile" ? "Profile" : "Team"}</span>
          <span className="text-right">Score</span>
        </div>

        <div className="space-y-2">
          {entries.map((entry) => (
            <Link
              key={entry.ownerId}
              href={
                destination === "profile"
                  ? {
                      pathname: PROFILE_ROUTES.detail(entry.ownerId),
                      query: { returnTo },
                    }
                  : {
                      pathname: `/teams/${entry.ownerId}`,
                      query: {
                        leagueId,
                        teamId: entry.teamId,
                        teamName: entry.name,
                        rank: entry.rank,
                        points: entry.totalPoints,
                      },
                    }
              }
              className={cn(
                "grid grid-cols-[44px_minmax(0,1fr)_88px] items-center gap-3 rounded-2xl border border-transparent px-3 py-3 transition-colors",
                entry.isMe
                  ? "border-sky-100 bg-sky-50"
                  : "bg-slate-50/55 hover:border-[#ddd5c6] hover:bg-white",
              )}
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center">
                <RankIcon rank={entry.rank} />
              </div>

              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    entry.isMe
                      ? "bg-sky-500 text-white"
                      : "bg-slate-200 text-slate-600",
                  )}
                >
                  {entry.initials}
                </div>

                <div className="min-w-0">
                  <p
                    className={cn(
                      "truncate text-sm font-semibold",
                      entry.isMe ? "text-sky-700" : "text-slate-800",
                    )}
                  >
                    {entry.name}
                  </p>
                  {entry.secondaryText ? (
                    <p className="truncate text-xs text-slate-400">{entry.secondaryText}</p>
                  ) : null}
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {entry.isMe ? (
                      <Badge className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] text-sky-700 hover:bg-sky-100">
                        Your team
                      </Badge>
                    ) : null}
                    <span className="text-xs text-slate-400">
                      {destination === "profile" ? "Open profile" : "Open team profile"}
                    </span>
                  </div>
                </div>
              </div>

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
