"use client";

import type { ProjectedRank } from "@/lib/features/analytics";

export function ProjectedRankCard({ projectedRank }: Readonly<{ projectedRank: ProjectedRank }>) {
  const shift = projectedRank.current - projectedRank.projected;
  const shiftStr = shift > 0 ? `+${shift}` : shift === 0 ? "=" : String(shift);

  return (
    <div className="rounded-[20px] border border-[#e2ddd6] bg-white px-5 py-5 shadow-[0_2px_12px_rgba(15,23,42,0.07)]">
      <p className="text-sm font-semibold text-slate-700">Projected Rank</p>

      <div className="mt-3 flex flex-col items-center gap-1">
        {/* Badge */}
        <span className="rounded-full bg-slate-100 px-3 py-0.5 text-sm font-medium text-slate-600">
          #{projectedRank.projected}
        </span>

        {/* Big delta */}
        <p className="mt-1 text-5xl font-light tracking-[-0.05em] text-slate-800">{shiftStr}</p>

        <p className="text-center text-xs text-slate-500">
          {shift > 0
            ? `+${shift} position by Week 10`
            : shift < 0
              ? `${Math.abs(shift)} positions down projected`
              : "Holding current position"}
        </p>
      </div>

      {/* Progress bar */}
      <div className="mt-4 space-y-1.5">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all"
            style={{ width: `${projectedRank.confidence}%` }}
          />
        </div>
        <p className="text-center text-xs font-medium text-slate-500">
          Confidence: {projectedRank.confidence}%
        </p>
      </div>
    </div>
  );
}
