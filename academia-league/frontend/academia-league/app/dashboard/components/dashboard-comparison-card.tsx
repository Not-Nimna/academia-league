"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import type { DashboardComparisonMetric } from "@/lib/features/analytics";

const legend = [
  { label: "Your Team", className: "bg-sky-400" },
  { label: "League Average", className: "bg-slate-300" },
  { label: "Top Team", className: "bg-blue-600" },
] as const;

function formatValue(value: number, format: DashboardComparisonMetric["format"]) {
  if (format === "currency") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  }

  if (format === "percent") {
    return `${value}`;
  }

  return new Intl.NumberFormat("en-US").format(value);
}

export function DashboardComparisonCard({
  metrics,
}: Readonly<{
  metrics: DashboardComparisonMetric[];
}>) {
  const maxValue = Math.max(
    ...metrics.flatMap((metric) => [metric.yourTeam, metric.leagueAverage, metric.topTeam]),
  );

  return (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/94 py-0 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.24)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <CardTitle className="text-[1.55rem] tracking-[-0.04em] text-slate-900">
            League Comparison
          </CardTitle>
          <div className="flex flex-wrap gap-3 text-xs text-slate-400">
            {legend.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${item.className}`} />
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-6 py-6">
        <div className="grid gap-6 md:grid-cols-3">
          {metrics.map((metric) => {
            const columns = [
              { value: metric.yourTeam, color: "bg-sky-400" },
              { value: metric.leagueAverage, color: "bg-slate-300" },
              { value: metric.topTeam, color: "bg-blue-600" },
            ];

            return (
              <div key={metric.label} className="space-y-4">
                <div className="grid h-56 grid-cols-3 items-end gap-3">
                  {columns.map((column, index) => (
                    <div key={`${metric.label}-${index}`} className="flex flex-col items-center gap-2">
                      <span className="text-sm font-semibold text-slate-600">
                        {formatValue(column.value, metric.format)}
                      </span>
                      <div
                        className={`w-full rounded-t-2xl ${column.color}`}
                        style={{
                          height: `${Math.max(22, (column.value / maxValue) * 180)}px`,
                        }}
                      />
                    </div>
                  ))}
                </div>
                <p className="text-center text-base font-medium text-slate-500">
                  {metric.label}
                </p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
