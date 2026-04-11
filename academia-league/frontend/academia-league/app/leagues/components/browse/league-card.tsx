"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Lock, Trophy, Users } from "lucide-react";

import { Badge } from "@/app/leagues/components/ui/badge";
import { Button } from "@/app/leagues/components/ui/button";
import { Card, CardContent } from "@/app/leagues/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/leagues/components/ui/dialog";
import { readLeaguesAuthSession } from "@/lib/features/leagues/api";
import type { League } from "@/lib/features/leagues";

export function LeagueCard({
  league,
  onJoinLeague,
}: Readonly<{
  league: League;
  onJoinLeague?: (league: League) => void;
}>) {
  const [showCourseDialog, setShowCourseDialog] = useState(false);
  const session = readLeaguesAuthSession();
  const isJoined = Boolean(league.myRole);
  const isJoinPending = league.myStatus === "pending";
  const isJoinRejected = league.myStatus === "rejected";
  const isOwnedByCurrentUser = session?.user.id === league.adminId;
  const enrolledCourses = session?.user.enrolledCourses ?? [];
  const hasMatchingCourse =
    league.courseTags.length === 0 ||
    enrolledCourses.some((course) =>
      league.courseTags.some((tag) => tag.toLowerCase() === course.toLowerCase()),
    );
  const isCourseMismatch = !isJoined && !isOwnedByCurrentUser && !hasMatchingCourse;
  const teamCount = league.currentTeams ?? 0;
  const actionLabel = isJoined
    ? "View league"
    : isOwnedByCurrentUser
      ? "You own this league"
    : isJoinPending
      ? "Request pending"
      : isCourseMismatch
        ? "Course mismatch"
      : "Join league";

  const handleJoinClick = () => {
    if (isCourseMismatch) {
      setShowCourseDialog(true);
      return;
    }

    onJoinLeague?.(league);
  };

  return (
    <>
      <Card className="rounded-[28px] border-[#ddd5c6] bg-white/94 py-0 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.22)]">
        <CardContent className="px-6 py-6">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
                  <Trophy className="h-7 w-7" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[2rem] font-semibold tracking-[-0.04em] text-slate-800">
                      {league.name}
                    </h3>
                    {league.visibility !== "public" ? (
                      <Lock className="h-4 w-4 text-slate-300" />
                    ) : null}
                  </div>
                  <p className="mt-1 text-lg text-slate-500">
                    Managed by league admin
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-4 text-base text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  {teamCount}/{league.maxParticipants} teams
                </span>
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  {league.semester}
                </span>
                <Badge className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700 hover:bg-emerald-100">
                  ${league.teamBudgetCap.toLocaleString()} budget cap
                </Badge>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {league.courseTags.map((tag) => (
                  <Badge
                    key={`${league.id}-${tag}`}
                    className="rounded-xl bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600 hover:bg-slate-100"
                    variant="outline"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>

              {isCourseMismatch ? (
                <p className="mt-3 max-w-2xl text-sm text-amber-700">
                  You need one of your profile courses to match this league before you can join.
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                {league.myStatus === "pending" ? (
                  <Badge className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-700 hover:bg-amber-100">
                    Join request pending
                  </Badge>
                ) : null}
                {isJoinRejected ? (
                  <Badge className="rounded-full bg-rose-100 px-3 py-1 text-sm text-rose-700 hover:bg-rose-100">
                    Previous request declined
                  </Badge>
                ) : null}
                {isOwnedByCurrentUser ? (
                  <Badge className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-700 hover:bg-amber-100">
                    Cannot join this league as you own it
                  </Badge>
                ) : null}
              </div>
            </div>

            <div className="flex min-w-[140px] flex-col items-end gap-6 text-right">
              {isJoined ? (
                <Link
                  className="text-lg font-medium text-sky-500 transition hover:text-sky-600"
                  href={`/teams?leagueId=${league.id}`}
                >
                  {actionLabel}
                </Link>
              ) : (
                <Button
                  className="rounded-full bg-[#458bd1] px-5 text-sm font-medium text-white hover:bg-[#3b7fbe] disabled:cursor-not-allowed disabled:bg-slate-300"
                  disabled={isJoinPending || isOwnedByCurrentUser}
                  onClick={handleJoinClick}
                  type="button"
                >
                  {actionLabel}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showCourseDialog} onOpenChange={setShowCourseDialog}>
        <DialogContent className="rounded-[28px] border-[#ddd5c6] bg-white/96 p-0 shadow-[0_32px_90px_-42px_rgba(15,23,42,0.35)] backdrop-blur" style={{ maxWidth: "none", width: "min(92vw, 560px)" }}>
          <DialogHeader className="border-b border-[#efe8db] px-7 py-6">
            <DialogTitle className="text-[1.4rem] tracking-tight">Course requirement</DialogTitle>
            <DialogDescription className="text-sm leading-6">
              This league is restricted to students enrolled in one of the listed courses.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 px-7 py-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                League courses
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {league.courseTags.map((tag) => (
                  <Badge
                    key={`dialog-${league.id}-${tag}`}
                    className="rounded-xl bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    variant="outline"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                Your profile courses
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {enrolledCourses.length > 0 ? (
                  enrolledCourses.map((course) => (
                    <Badge
                      key={`enrolled-${course}`}
                      className="rounded-xl bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700 hover:bg-emerald-100"
                      variant="outline"
                    >
                      {course}
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No courses are saved on your profile yet.</p>
                )}
              </div>
            </div>

            <p className="text-sm leading-6 text-amber-700">
              Add one of the required courses to your profile before requesting to join this league.
            </p>
          </div>

          <DialogFooter className="border-t border-[#efe8db] px-7 py-4">
            <Button
              className="rounded-full bg-[#458bd1] px-5 text-sm font-medium text-white hover:bg-[#3b7fbe]"
              onClick={() => setShowCourseDialog(false)}
              type="button"
            >
              Got it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
