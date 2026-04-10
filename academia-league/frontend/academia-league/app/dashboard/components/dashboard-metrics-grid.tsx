"use client";

import { Card, CardContent } from "@/app/leagues/components/ui/card";
import type { DashboardStat, DashboardStatFormat } from "@/lib/features/analytics";

function formatStatValue(value: number, format: DashboardStatFormat) {
  switch (format) {
    case "currency":
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(value);
    case "percent":
      return `${value}%`;
    case "rank":
      return `# ${value}`;
    default:
      return new Intl.NumberFormat("en-US").format(value);
  }
}

export function DashboardMetricsGrid({
  stats,
}: Readonly<{
  stats: DashboardStat[];
}>) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <Card
          key={stat.id}
          className="rounded-[24px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_18px_55px_-35px_rgba(15,23,42,0.25)]"
        >
          <CardContent className="px-5 py-5">
            <p className="text-base text-slate-500">{stat.label}</p>
            <p className="mt-3 text-4xl font-light tracking-[-0.05em] text-slate-700">
              {formatStatValue(stat.value, stat.format)}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
