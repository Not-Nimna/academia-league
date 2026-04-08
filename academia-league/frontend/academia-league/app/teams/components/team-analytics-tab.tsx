'use client'

import type { CSSProperties } from 'react'
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'
import { Badge } from "@/app/leagues/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import { Progress } from "@/app/leagues/components/ui/progress";
import {
  mockPointsByCourse,
  mockTeamWorthTrend,
  mockTopPerformers,
  mockUpcomingDeadlines,
} from '@/lib/features/leagues/data/mock'

/**
 * TeamAnalyticsTab - Team performance analytics and insights
 *
 * TODO: Backend Integration
 * - GET /api/teams/:teamId/analytics/worth-trend - Fetch worth trend over time
 * - GET /api/teams/:teamId/analytics/points-by-course - Fetch points breakdown by course
 * - GET /api/teams/:teamId/analytics/performers - Fetch top/bottom performers
 * - GET /api/teams/:teamId/deadlines - Fetch upcoming grade deadlines
 */
export function TeamAnalyticsTab() {
    return (
        <div className="grid gap-6 xl:grid-cols-2">
            {/* Team Worth Trend */}
            <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                    <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">Team Worth Trend</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 px-6 py-6">
                    {mockTeamWorthTrend.map((week, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                            <span className="text-sm text-slate-500">{week.week}</span>
                            <span className={`font-semibold ${week.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                {week.change >= 0 ? '+' : ''}{week.change}
              </span>
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Key Performers */}
            <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                    <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">Key Performers</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 px-6 py-6">
                    <div className="rounded-[20px] border border-emerald-200 bg-emerald-50/70 p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <TrendingUp className="h-4 w-4 text-green-600" />
                            <span className="text-sm text-green-600 font-medium">Top Performer</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="font-semibold">{mockTopPerformers[0].name}</span>
                            <span className="text-green-600 font-semibold">{mockTopPerformers[0].points} pts</span>
                        </div>
                    </div>

                    <div className="rounded-[20px] border border-rose-200 bg-rose-50/70 p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <TrendingDown className="h-4 w-4 text-red-600" />
                            <span className="text-sm text-red-600 font-medium">Needs Attention</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="font-semibold">{mockTopPerformers[1].name}</span>
                            <span className="text-red-600 font-semibold">{mockTopPerformers[1].points} pts</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Points by Course */}
            <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                    <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">Points by Course</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 px-6 py-6">
                    {mockPointsByCourse.map((course, idx) => (
                        <div key={idx} className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                                <span className="font-medium">{course.course}</span>
                                <span>{course.points} pts</span>
                            </div>
                            <Progress
                                value={(course.points / 500) * 100}
                                className="h-2"
                                style={{
                                    '--progress-foreground': course.color
                                } as CSSProperties}
                            />
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Upcoming Grade-Impact Events */}
            <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                    <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">Upcoming Grade-Impact Events</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 px-6 py-6">
                    {mockUpcomingDeadlines.map((deadline, idx) => (
                        <div key={idx} className="flex items-center justify-between rounded-[18px] border border-slate-200 p-3">
                            <div className="flex items-center gap-3">
                                <AlertCircle className="h-4 w-4 text-amber-500" />
                                <div>
                                    <p className="font-medium text-sm">{deadline.name}</p>
                                    <p className="text-xs text-slate-500">{deadline.code}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-slate-700">{deadline.date}</p>
                                <Badge variant="outline" className="text-xs border-[#ddd5c6]">
                                    Reminder!
                                </Badge>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    )
}
