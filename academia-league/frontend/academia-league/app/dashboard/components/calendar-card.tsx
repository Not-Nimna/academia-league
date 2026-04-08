"use client";

import { cn } from "@/app/leagues/components/ui/cn";
import type { CalendarDay } from "@/lib/features/analytics";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"] as const;

export function CalendarCard({
  month,
  days,
  progress,
}: Readonly<{ month: string; days: CalendarDay[]; progress: number }>) {
  return (
    <div className="rounded-[20px] border border-[#e2ddd6] bg-white px-5 py-5 shadow-[0_2px_12px_rgba(15,23,42,0.07)]">
      <p className="text-sm font-semibold text-slate-800">{month}</p>

      {/* Weekday headers */}
      <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-medium text-slate-400">
        {WEEKDAYS.map((d, i) => <span key={i}>{d}</span>)}
      </div>

      {/* Days */}
      <div className="mt-1 grid grid-cols-7 gap-y-0.5">
        {days.map((day) => (
          <div
            key={day.day}
            className={cn(
              "flex h-8 items-center justify-center rounded-lg text-xs font-medium",
              day.highlighted
                ? "bg-sky-100 font-semibold text-sky-700"
                : day.muted
                  ? "text-slate-400"
                  : "text-slate-700",
            )}
          >
            {day.day}
          </div>
        ))}
      </div>

      {/* Progress */}
      <div className="mt-4 space-y-1.5">
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-sky-400 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-center text-[11px] font-medium text-slate-500">
          Semester Progress:{" "}
          <span className="text-sky-600">{progress}%</span>
        </p>
      </div>
    </div>
  );
}
