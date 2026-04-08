"use client";

import { cn } from "@/app/leagues/components/ui/cn";
import type { UpcomingEvent } from "@/lib/features/analytics";

function impactClass(impact: UpcomingEvent["impact"]) {
  if (impact === "High") return "bg-amber-100 text-amber-700";
  if (impact === "Medium") return "bg-sky-100 text-sky-700";
  return "bg-emerald-100 text-emerald-700";
}

function impactDot(impact: UpcomingEvent["impact"]) {
  if (impact === "High") return "bg-amber-400";
  if (impact === "Medium") return "bg-sky-400";
  return "bg-emerald-400";
}

export function UpcomingEventsCard({ events }: Readonly<{ events: UpcomingEvent[] }>) {
  return (
    <div className="rounded-[20px] border border-[#e2ddd6] bg-white px-5 py-5 shadow-[0_2px_12px_rgba(15,23,42,0.07)]">
      <p className="text-sm font-semibold text-slate-700">Upcoming Impact Events</p>

      <div className="mt-3 space-y-3">
        {events.length === 0 && (
          <p className="text-xs text-slate-400">No upcoming events.</p>
        )}
        {events.map((ev) => (
          <div key={ev.id} className="flex items-start gap-2.5">
            <span className={cn("mt-1 h-2 w-2 shrink-0 rounded-full", impactDot(ev.impact))} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">
                {ev.component.toUpperCase()} — {ev.name}
              </p>
              <p className="text-xs text-slate-500">
                {ev.daysUntil === 0 ? "Due today" : `— ${ev.daysUntil} day${ev.daysUntil > 1 ? "s" : ""}`}
              </p>
            </div>
          </div>
        ))}
      </div>

      {events.length > 0 && (
        <div className={cn("mt-4 rounded-lg px-3 py-2 text-xs font-semibold", impactClass(events[0].impact))}>
          Potential point swing: {events[0].impact}
        </div>
      )}
    </div>
  );
}
