'use client'

import type { CSSProperties } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import { Progress } from '@/app/leagues/components/ui/progress'
import { useTeamAnalytics } from '@/lib/features/teams/hooks'
import type { TeamAnalyticsPerformer } from '@/lib/features/teams/types'

function EmptyState({ message }: Readonly<{ message: string }>) {
  return <p className="text-sm text-slate-500">{message}</p>
}

function PerformerCard({
  label,
  performer,
  tone,
}: Readonly<{
  label: string
  performer: TeamAnalyticsPerformer | null
  tone: 'positive' | 'negative'
}>) {
  const isPositive = tone === 'positive'

  return (
    <div
      className={`rounded-[20px] p-4 ${
        isPositive
          ? 'border border-emerald-200 bg-emerald-50/70'
          : 'border border-rose-200 bg-rose-50/70'
      }`}
    >
      <div className="mb-1 flex items-center gap-2">
        {isPositive ? (
          <TrendingUp className="h-4 w-4 text-green-600" />
        ) : (
          <TrendingDown className="h-4 w-4 text-red-600" />
        )}
        <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
          {label}
        </span>
      </div>
      {performer ? (
        <div className="flex items-center justify-between gap-4">
          <span className="font-semibold text-slate-900">{performer.name}</span>
          <span className={`font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {performer.points.toLocaleString()} pts
          </span>
        </div>
      ) : (
        <EmptyState message="No roster performance data yet." />
      )}
    </div>
  )
}

export function TeamAnalyticsTab({ teamId }: Readonly<{ teamId?: string | number | null }>) {
  const { error, isLoading, snapshot } = useTeamAnalytics(teamId)
  const maxCoursePoints = Math.max(
    1,
    ...((snapshot?.pointsByCourse ?? []).map((course) => course.points)),
  )
  const bottomPerformer =
    snapshot?.topPerformers.bottom?.name === snapshot?.topPerformers.top?.name
      ? null
      : snapshot?.topPerformers.bottom ?? null

    return (
        <div className="grid gap-6 xl:grid-cols-2">
            {/* Team Worth Trend */}
            <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                    <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">Team Worth Trend</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 px-6 py-6">
                    {isLoading ? (
                        <EmptyState message="Loading analytics..." />
                    ) : error ? (
                        <EmptyState message={error} />
                    ) : snapshot?.worthTrend.length ? (
                        snapshot.worthTrend.map((week) => (
                            <div key={week.week} className="flex items-center justify-between">
                                <span className="text-sm text-slate-500">{week.week}</span>
                                <span className="font-semibold text-slate-900">
                                    {week.value.toLocaleString()}
                                </span>
                            </div>
                        ))
                    ) : (
                        <EmptyState message="No worth trend available yet." />
                    )}
                </CardContent>
            </Card>

            {/* Key Performers */}
            <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                    <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">Key Performers</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 px-6 py-6">
                    {isLoading ? (
                        <EmptyState message="Loading analytics..." />
                    ) : error ? (
                        <EmptyState message={error} />
                    ) : (
                        <>
                            <PerformerCard
                                label="Top Performer"
                                performer={snapshot?.topPerformers.top ?? null}
                                tone="positive"
                            />
                            <PerformerCard
                                label="Needs Attention"
                                performer={bottomPerformer}
                                tone="negative"
                            />
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Points by Course */}
            <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                    <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">Points by Course</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 px-6 py-6">
                    {isLoading ? (
                        <EmptyState message="Loading analytics..." />
                    ) : error ? (
                        <EmptyState message={error} />
                    ) : snapshot?.pointsByCourse.length ? (
                        snapshot.pointsByCourse.map((course) => (
                            <div key={course.course} className="space-y-1">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-medium">{course.course}</span>
                                    <span>{course.points.toLocaleString()} pts</span>
                                </div>
                                <Progress
                                    value={(course.points / maxCoursePoints) * 100}
                                    className="h-2"
                                    style={{
                                        '--progress-foreground': course.color
                                    } as CSSProperties}
                                />
                            </div>
                        ))
                    ) : (
                        <EmptyState message="No course scoring data available yet." />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
