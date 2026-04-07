'use client'

import type { CSSProperties } from 'react'
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'
import { Badge } from '@/lib/features/leagues/components/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/lib/features/leagues/components/card'
import { Progress } from '@/lib/features/leagues/components/progress'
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
        <div className="grid grid-cols-2 gap-6">
            {/* Team Worth Trend */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">Team Worth Trend</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    {mockTeamWorthTrend.map((week, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">{week.week}</span>
                            <span className={`font-semibold ${week.change >= 0 ? 'text-success' : 'text-destructive'}`}>
                {week.change >= 0 ? '+' : ''}{week.change}
              </span>
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Key Performers */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">Key Performers</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="p-3 rounded-lg bg-green-50 border border-green-200">
                        <div className="flex items-center gap-2 mb-1">
                            <TrendingUp className="h-4 w-4 text-green-600" />
                            <span className="text-sm text-green-600 font-medium">Top Performer</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="font-semibold">{mockTopPerformers[0].name}</span>
                            <span className="text-green-600 font-semibold">{mockTopPerformers[0].points} pts</span>
                        </div>
                    </div>

                    <div className="p-3 rounded-lg bg-red-50 border border-red-200">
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
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">Points by Course</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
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
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">Upcoming Grade-Impact Events</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    {mockUpcomingDeadlines.map((deadline, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 border rounded-lg">
                            <div className="flex items-center gap-3">
                                <AlertCircle className="h-4 w-4 text-amber-500" />
                                <div>
                                    <p className="font-medium text-sm">{deadline.name}</p>
                                    <p className="text-xs text-muted-foreground">{deadline.code}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm">{deadline.date}</p>
                                <Badge variant="outline" className="text-xs">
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
