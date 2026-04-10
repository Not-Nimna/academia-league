"use client";

import { TrendingUp } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import type { DashboardStatFormat, DashboardTrendPoint } from "@/lib/features/analytics";

function formatValue(value: number, format: DashboardStatFormat) {
  if (format === "currency") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  }

  if (format === "percent") {
    return `${value}%`;
  }

  return new Intl.NumberFormat("en-US").format(value);
}

function buildChart(points: DashboardTrendPoint[], width: number, height: number) {
  const padding = { top: 18, right: 8, bottom: 16, left: 8 };
  const values = points.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const getX = (index: number) =>
    padding.left + (index / Math.max(points.length - 1, 1)) * (width - padding.left - padding.right);
  const getY = (value: number) =>
    padding.top + ((max - value) / range) * (height - padding.top - padding.bottom);

  const line = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${getX(index)} ${getY(point.value)}`)
    .join(" ");

  const area = `${line} L ${getX(points.length - 1)} ${height - padding.bottom} L ${getX(0)} ${height - padding.bottom} Z`;

  const ticks = Array.from({ length: 4 }, (_, index) => {
    const ratio = index / 3;
    const value = Math.round(max - ratio * range);

    return {
      value,
      y: padding.top + ratio * (height - padding.top - padding.bottom),
    };
  });

  return { area, line, ticks };
}

export function DashboardTrendCard({
  title,
  points,
  format = "number",
}: Readonly<{
  title: string;
  points: DashboardTrendPoint[];
  format?: DashboardStatFormat;
}>) {
  const width = 720;
  const height = 260;
  const chart = buildChart(points, width, height);

  return (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/94 py-0 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.24)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2 text-[1.55rem] tracking-[-0.04em] text-slate-900">
            <TrendingUp className="h-5 w-5 text-sky-500" />
            {title}
          </CardTitle>
          <button className="text-sm font-semibold text-sky-600 transition hover:text-sky-700" type="button">
            Details
          </button>
        </div>
      </CardHeader>
      <CardContent className="px-6 py-5">
        <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-4">
          <div className="flex flex-col justify-between py-2 text-sm text-slate-400">
            {chart.ticks.map((tick) => (
              <span key={`${title}-${tick.value}`}>{formatValue(tick.value, format)}</span>
            ))}
          </div>
          <div>
            <svg
              className="h-[260px] w-full"
              viewBox={`0 0 ${width} ${height}`}
              preserveAspectRatio="none"
              aria-hidden
            >
              {chart.ticks.map((tick) => (
                <line
                  key={`${title}-${tick.y}`}
                  x1="0"
                  x2={width}
                  y1={tick.y}
                  y2={tick.y}
                  stroke="#dbe6f3"
                  strokeDasharray="4 6"
                />
              ))}
              <path d={chart.area} fill="url(#dashboard-trend-fill)" opacity="0.9" />
              <path
                d={chart.line}
                fill="none"
                stroke="#60a5fa"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="4"
              />
            </svg>
            <div className="mt-4 grid grid-cols-8 text-sm text-slate-400">
              {points.map((point) => (
                <span key={`${title}-${point.label}`} className="text-center">
                  {point.label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <svg className="h-0 w-0">
          <defs>
            <linearGradient id="dashboard-trend-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#dbeafe" stopOpacity="0.18" />
            </linearGradient>
          </defs>
        </svg>
      </CardContent>
    </Card>
  );
}
