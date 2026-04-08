"use client";

import { useState } from "react";

import { Badge } from "@/app/leagues/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/leagues/components/ui/table";
import type { PlayerAssessment, PlayerAssessmentTab } from "@/lib/features/roster/types";

const assessmentTabs: { id: PlayerAssessmentTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "submitted", label: "Submitted" },
  { id: "history", label: "History" },
];

function statusClassName(status: PlayerAssessment["status"]) {
  switch (status) {
    case "approved":
      return "bg-emerald-100 text-emerald-700 hover:bg-emerald-100";
    case "pending":
      return "bg-amber-100 text-amber-700 hover:bg-amber-100";
    default:
      return "bg-rose-100 text-rose-700 hover:bg-rose-100";
  }
}

export function PlayerAssessmentsCard({
  assessments,
}: Readonly<{
  assessments: PlayerAssessment[];
}>) {
  const [activeTab, setActiveTab] = useState<PlayerAssessmentTab>("overview");

  const visibleAssessments = assessments.filter((assessment) => {
    if (activeTab === "overview") {
      return assessment.status === "approved";
    }

    return assessment.tab === activeTab;
  });

  return (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <CardTitle className="text-[1.65rem] tracking-[-0.04em] text-slate-900">
          Assessments
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 px-0 py-6">
        <div className="px-6">
          <div className="inline-flex rounded-full border border-[#ddd5c6] bg-[#f5f2eb] p-1">
            {assessmentTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-white text-sky-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-slate-200/80">
              <TableHead className="px-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Course
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Type
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Assessment
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Grade
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Points
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Worth Impact
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Evidence
              </TableHead>
              <TableHead className="pr-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleAssessments.map((assessment) => (
              <TableRow key={assessment.id} className="border-slate-200/70">
                <TableCell className="px-6 text-lg font-medium text-slate-900">
                  {assessment.course}
                </TableCell>
                <TableCell className="text-base text-slate-500">{assessment.type}</TableCell>
                <TableCell className="text-base text-slate-900">{assessment.assessment}</TableCell>
                <TableCell className="text-base font-medium text-slate-900">{assessment.grade}</TableCell>
                <TableCell className="text-base text-slate-900">{assessment.points}</TableCell>
                <TableCell
                  className={`text-base font-medium ${
                    assessment.worthImpact >= 0 ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {assessment.worthImpact >= 0 ? "+" : "-"}${Math.abs(assessment.worthImpact)}
                </TableCell>
                <TableCell className="text-base text-slate-500">{assessment.evidence}</TableCell>
                <TableCell className="pr-6">
                  <Badge className={statusClassName(assessment.status)}>
                    {assessment.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
