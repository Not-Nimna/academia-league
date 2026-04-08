"use client";

import { ArrowDown, ArrowUp } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import type { PlayerRecentChange } from "@/lib/features/roster/types";

export function PlayerRecentChangesCard({
  changes,
}: Readonly<{
  changes: PlayerRecentChange[];
}>) {
  return (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <CardTitle className="text-[1.65rem] tracking-[-0.04em] text-slate-900">
          Recent Changes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 px-6 py-6">
        {changes.map((change) => {
          const positive = change.worthImpact >= 0;

          return (
            <div key={change.id} className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    positive
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-rose-50 text-rose-600"
                  }`}
                >
                  {positive ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xl font-medium text-slate-900">
                    {change.title}
                  </p>
                  <p className="text-base text-slate-500">{change.dateLabel}</p>
                </div>
              </div>
              <p className={`text-2xl font-semibold ${positive ? "text-emerald-600" : "text-rose-600"}`}>
                {positive ? "+" : "-"}${Math.abs(change.worthImpact)}
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
