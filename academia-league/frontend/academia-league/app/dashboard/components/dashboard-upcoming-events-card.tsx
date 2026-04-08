"use client";

import { CalendarDays } from "lucide-react";

import { Badge } from "@/app/leagues/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import type { DashboardUpcomingEvent } from "@/lib/features/analytics";

function impactClassName(impact: DashboardUpcomingEvent["impact"]) {
  switch (impact) {
    case "High":
      return "bg-amber-100 text-amber-700 hover:bg-amber-100";
    case "Medium":
      return "bg-sky-100 text-sky-700 hover:bg-sky-100";
    default:
      return "bg-emerald-100 text-emerald-700 hover:bg-emerald-100";
  }
}

export function DashboardUpcomingEventsCard({
  events,
}: Readonly<{
  events: DashboardUpcomingEvent[];
}>) {
  return (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/94 py-0 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.24)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <CardTitle className="text-[1.45rem] tracking-[-0.04em] text-slate-900">
          Upcoming Impact Events
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 px-6 py-6">
        {events.map((event) => (
          <div key={event.id} className="rounded-[20px] border border-slate-200 bg-slate-50/60 px-4 py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <p className="text-base font-semibold text-slate-800">
                  {event.course} {event.name}
                </p>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <CalendarDays className="h-4 w-4 text-sky-500" />
                  {event.daysUntil} days away
                </div>
              </div>
              <Badge className={impactClassName(event.impact)}>{event.impact}</Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
