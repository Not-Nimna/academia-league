"use client";

import type { ComparisonMetric } from "@/lib/features/analytics";

function fmt(v: number, format: ComparisonMetric["format"]): string {
  if (format === "currency")
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 0,
    }).format(v);
  if (format === "percent") return String(v);
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(v);
}

const COLS = [
  { key: "myTeam" as const, color: "#93c5fd" },   // sky-300 — Your Team
  { key: "leagueAverage" as const, color: "#94a3b8" }, // slate-400 — League Average
  { key: "topTeam" as const, color: "#2563eb" },   // blue-600 — Top Team
] as const;

const LEGEND = [
  { label: "Your Team", color: "#93c5fd" },
  { label: "League Average", color: "#94a3b8" },
  { label: "Top Team", color: "#2563eb" },
];

export function ComparisonCard({ metrics }: Readonly<{ metrics: ComparisonMetric[] }>) {
  const maxVal = Math.max(
    ...metrics.flatMap((m) => [m.myTeam, m.leagueAverage, m.topTeam]),
    1,
  );

  return (
    <div className="rounded-[20px] border border-[#e2ddd6] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.07)]">
      {/* Header */}
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p className="text-[0.95rem] font-semibold text-slate-800">League Scoring Comparison</p>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {LEGEND.map((l) => (
              <span key={l.label} className="flex items-center gap-1 text-[11px] text-slate-500">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ background: l.color }}
                />
                {l.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="px-5 pb-5 pt-4">
        <div className="flex justify-around gap-2">
          {metrics.map((m) => {
            const barH = 140;
            return (
              <div key={m.label} className="flex flex-col items-center gap-3">
                <div className="flex items-end gap-1.5" style={{ height: `${barH}px` }}>
                  {COLS.map((col) => {
                    const val = m[col.key];
                    const h = Math.max(12, (val / maxVal) * barH);
                    return (
                      <div key={col.key} className="flex flex-col items-center gap-1" style={{ width: "28px" }}>
                        <span className="text-[10px] font-semibold leading-tight text-slate-600">
                          {fmt(val, m.format)}
                        </span>
                        <div
                          className="w-full rounded-t-md"
                          style={{ height: `${h}px`, background: col.color }}
                        />
                      </div>
                    );
                  })}
                </div>
                <p className="text-center text-[11px] font-medium text-slate-500">{m.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
