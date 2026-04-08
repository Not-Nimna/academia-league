"use client";

import { Badge } from "@/app/leagues/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import { Progress } from "@/app/leagues/components/ui/progress";
import type { DashboardProjectedRank } from "@/lib/features/analytics";

export function DashboardProjectedRankCard({
  projectedRank,
}: Readonly<{
  projectedRank: DashboardProjectedRank;
}>) {
  const rankShift = projectedRank.current - projectedRank.projected;

  return (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/94 py-0 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.24)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <CardTitle className="text-[1.45rem] tracking-[-0.04em] text-slate-900">
          Projected Rank
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6 py-6 text-center">
        <Badge className="rounded-full bg-slate-100 px-3 py-1 text-base text-slate-600 hover:bg-slate-100">
          #{projectedRank.projected}
        </Badge>
        <p className="mt-4 text-6xl font-light tracking-[-0.06em] text-slate-800">
          {rankShift > 0 ? `+${rankShift}` : rankShift}
        </p>
        <p className="mt-2 text-base text-slate-500">
          {rankShift > 0 ? `Up ${rankShift} place by finals` : "Holding current position"}
        </p>

        <div className="mt-8 space-y-3">
          <Progress className="h-3 bg-slate-100 [&_[data-slot=progress-indicator]]:bg-emerald-400" value={projectedRank.confidence} />
          <p className="text-sm font-medium text-slate-500">
            Confidence: {projectedRank.confidence}%
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
