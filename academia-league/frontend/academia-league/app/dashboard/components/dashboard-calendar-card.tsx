"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import { Progress } from "@/app/leagues/components/ui/progress";
import { cn } from "@/app/leagues/components/ui/cn";
import {
  DASHBOARD_WEEKDAY_LABELS,
  type DashboardCalendarDay,
} from "@/lib/features/analytics";

export function DashboardCalendarCard({
  days,
  month,
  progress,
}: Readonly<{
  days: DashboardCalendarDay[];
  month: string;
  progress: number;
}>) {
  return (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/94 py-0 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.24)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <CardTitle className="text-[1.45rem] tracking-[-0.04em] text-slate-900">
          {month}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6 py-6">
        <div className="grid grid-cols-7 gap-2 text-center text-sm font-medium text-slate-400">
          {DASHBOARD_WEEKDAY_LABELS.map((label, index) => (
            <span key={`${label}-${index}`}>{label}</span>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-7 gap-2">
          {days.map((day, index) => (
            <div
              key={`${day.day}-${day.highlighted ? "highlighted" : "default"}-${day.muted ? "muted" : "active"}-${index}`}
              className={cn(
                "flex h-11 items-center justify-center rounded-xl text-sm font-medium",
                day.highlighted
                  ? "bg-sky-100 text-sky-700"
                  : day.muted
                    ? "bg-slate-100 text-slate-500"
                    : "text-slate-500",
              )}
            >
              {day.day}
            </div>
          ))}
        </div>

        <div className="mt-8 space-y-3">
          <Progress value={progress} className="h-3 bg-slate-100 [&_[data-slot=progress-indicator]]:bg-sky-400" />
          <p className="text-center text-sm font-medium text-slate-500">
            Semester Progress: <span className="text-sky-600">{progress}%</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
