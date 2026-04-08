"use client";

import { Activity, Clock3, DollarSign, Sparkles } from "lucide-react";

import { Card, CardContent } from "@/app/leagues/components/ui/card";
import type { PlayerDetailStats } from "@/lib/features/roster/types";

function StatCard({
  icon: Icon,
  label,
  value,
  valueClassName = "text-slate-950",
}: Readonly<{
  icon: typeof DollarSign;
  label: string;
  value: string;
  valueClassName?: string;
}>) {
  return (
    <Card className="rounded-[24px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_18px_50px_-36px_rgba(15,23,42,0.22)]">
      <CardContent className="space-y-5 px-6 py-6">
        <div className="flex items-center gap-3 text-slate-500">
          <Icon className="h-5 w-5 text-sky-500" />
          <span className="text-sm font-semibold uppercase tracking-[0.18em]">
            {label}
          </span>
        </div>
        <p className={`text-4xl font-semibold tracking-[-0.05em] ${valueClassName}`}>
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

export function PlayerStatsGrid({
  stats,
}: Readonly<{
  stats: PlayerDetailStats;
}>) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      <StatCard icon={DollarSign} label="Current Worth" value={`$${stats.currentWorth}`} />
      <StatCard icon={Sparkles} label="Season Points" value={`${stats.seasonPoints}`} />
      <StatCard
        icon={Activity}
        label="Recent Change"
        value={`${stats.recentChangePercent > 0 ? "+" : ""}${stats.recentChangePercent}%`}
        valueClassName={stats.recentChangePercent >= 0 ? "text-emerald-600" : "text-rose-600"}
      />
      <StatCard icon={Clock3} label="Pending Items" value={`${stats.pendingItems}`} />
    </div>
  );
}
