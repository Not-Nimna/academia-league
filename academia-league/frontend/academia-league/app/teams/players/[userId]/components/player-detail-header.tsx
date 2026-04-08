"use client";

import Link from "next/link";
import { ArrowLeft, Bell, Shield } from "lucide-react";

import { Badge } from "@/app/leagues/components/ui/badge";
import { Button } from "@/app/leagues/components/ui/button";
import type { PlayerDetailSnapshot } from "@/lib/features/roster/types";
import { TEAMS_ROUTES } from "@/lib/features/teams/constants";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function PlayerDetailHeader({
  snapshot,
}: Readonly<{
  snapshot: PlayerDetailSnapshot;
}>) {
  return (
    <div className="space-y-6">
      <Link
        href={TEAMS_ROUTES.list}
        className="inline-flex items-center gap-2 text-sm font-medium text-sky-600 transition hover:text-sky-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Manage Your Team
      </Link>

      <div className="flex flex-col gap-6 rounded-[28px] border border-[#ddd5c6] bg-white/92 px-6 py-6 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)] sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-sky-50 text-3xl font-semibold text-sky-600">
            {getInitials(snapshot.player.user.displayName)}
          </div>
          <div className="space-y-3">
            <div>
              <h1 className="text-4xl font-semibold tracking-[-0.05em] text-slate-950">
                {snapshot.player.user.displayName}
              </h1>
              <p className="mt-2 text-lg text-slate-500">
                {snapshot.player.user.email}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {snapshot.isOnRoster ? (
                <Badge className="rounded-full bg-sky-100 px-3 py-1 text-sky-700 hover:bg-sky-100">
                  On your roster
                </Badge>
              ) : null}
              <Badge
                variant="outline"
                className="rounded-full border-[#ddd5c6] bg-white px-3 py-1 text-slate-600"
              >
                <Shield className="mr-1 h-3.5 w-3.5" />
                Private league data
              </Badge>
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="h-11 rounded-full border-[#ddd5c6] bg-white px-5 text-slate-700"
        >
          <Bell className="h-4 w-4" />
          Nudge
        </Button>
      </div>
    </div>
  );
}
