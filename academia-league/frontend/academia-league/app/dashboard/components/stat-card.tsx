"use client";

import type { DashboardStat } from "@/lib/features/analytics";

function fmt(value: number, format: DashboardStat["format"]): string {
  if (format === "rank") return `# ${value}`;
  if (format === "percent") return `${value}%`;
  if (format === "currency")
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  return new Intl.NumberFormat("en-US").format(value);
}

export function StatCard({ stat }: Readonly<{ stat: DashboardStat }>) {
  return (
    <div className="rounded-[16px] border border-[#e2ddd6] bg-white px-5 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.06)]">
      <p className="text-sm text-slate-500">{stat.label}</p>
      <p className="mt-2 text-[2rem] font-light tracking-[-0.04em] text-slate-800">
        {fmt(stat.value, stat.format)}
      </p>
    </div>
  );
}
