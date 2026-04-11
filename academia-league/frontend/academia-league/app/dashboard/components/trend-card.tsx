"use client";

import { TrendingUp } from "lucide-react";

import type { TrendPoint } from "@/lib/features/analytics";

function fmtTick(v: number, currency: boolean): string {
  if (currency)
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 0,
    }).format(v);
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 0 }).format(v);
}

function buildSvg(points: TrendPoint[], w: number, h: number) {
  const pad = { top: 12, right: 4, bottom: 12, left: 4 };
  const vals = points.map((p) => p.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = max - min || 1;

  const x = (i: number) =>
    pad.left + (i / Math.max(points.length - 1, 1)) * (w - pad.left - pad.right);
  const y = (v: number) =>
    pad.top + ((max - v) / range) * (h - pad.top - pad.bottom);

  const linePts = points.map((p, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(" ");
  const area = `${linePts} L ${x(points.length - 1).toFixed(1)} ${h} L ${x(0).toFixed(1)} ${h} Z`;

  const ticks = [0, 1, 2, 3].map((i) => {
    const ratio = i / 3;
    return {
      value: Math.round(max - ratio * range),
      y: pad.top + ratio * (h - pad.top - pad.bottom),
    };
  });

  return { linePts, area, ticks, x, y, points };
}

const GRAD_ID_COUNTER = { n: 0 };

export function TrendCard({
  title,
  points,
  currency = false,
}: Readonly<{ title: string; points: TrendPoint[]; currency?: boolean }>) {
  const W = 640;
  const H = 180;
  const { linePts, area, ticks, x, y } = buildSvg(points, W, H);
  const gradId = `tg-${title.replace(/\s+/g, "")}`;

  return (
    <div className="rounded-[20px] border border-[#e2ddd6] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.07)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-sky-500" />
          <p className="text-[0.95rem] font-semibold text-slate-800">{title}</p>
        </div>
        <button type="button" className="text-sm font-medium text-sky-600 hover:text-sky-700">
          Details &rsaquo;
        </button>
      </div>

      {/* Chart */}
      <div className="px-5 pb-4 pt-3">
        <div className="grid grid-cols-[40px_minmax(0,1fr)] gap-2">
          {/* Y-axis labels */}
          <div className="flex flex-col justify-between py-1 text-right text-[11px] text-slate-400">
            {ticks.map((t, index) => (
              <span key={`tick-label-${index}`}>{fmtTick(t.value, currency)}</span>
            ))}
          </div>

          {/* SVG chart */}
          <div>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="h-[160px] w-full"
              preserveAspectRatio="none"
              aria-hidden
            >
              <defs>
                <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.08" />
                </linearGradient>
              </defs>
              {/* Grid lines */}
              {ticks.map((t, index) => (
                <line
                  key={`tick-line-${index}`}
                  x1="0" x2={W} y1={t.y} y2={t.y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 5"
                  strokeWidth="1"
                />
              ))}
              {/* Fill area */}
              <path d={area} fill={`url(#${gradId})`} />
              {/* Line */}
              <path
                d={linePts}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Dots */}
              {points.map((p, i) => (
                <circle
                  key={p.label}
                  cx={x(i)}
                  cy={y(p.value)}
                  r="3.5"
                  fill="white"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
              ))}
            </svg>

            {/* X-axis labels */}
            <div
              className="mt-1 grid text-[11px] text-slate-400"
              style={{ gridTemplateColumns: `repeat(${points.length}, 1fr)` }}
            >
              {points.map((p) => (
                <span key={p.label} className="text-center">
                  {p.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
