'use client'

import Link from "next/link";
import { useState } from 'react'
import { Paperclip, Eye, Edit, Trash2 } from 'lucide-react'
import { Badge } from "@/app/leagues/components/ui/badge";
import { Button } from "@/app/leagues/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/leagues/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/leagues/components/ui/tabs";
import {
  mockGradeSubmissions,
  mockRoster,
} from '@/lib/features/leagues/data/mock'
import { TEAMS_ROUTES } from '@/lib/features/teams/constants'

/**
 * GradeSubmissionsTab - Student grade submission management
 *
 * TODO: Backend Integration
 * - GET /api/users/:userId/submissions - Fetch user's grade submissions
 * - GET /api/teams/:teamId/submissions - Fetch team grade submissions
 * - POST /api/submissions - Create new grade submission
 * - PUT /api/submissions/:id - Update grade submission
 * - DELETE /api/submissions/:id - Delete rejected submission
 * - POST /api/submissions/:id/resubmit - Resubmit evidence
 */
export function GradeSubmissionsTab() {
    const [activeTab, setActiveTab] = useState('my')

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'approved':
                return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Approved</Badge>
            case 'pending':
                return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Pending</Badge>
            case 'rejected':
                return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Rejected</Badge>
            default:
                return <Badge variant="outline">{status}</Badge>
        }
    }

    // Generate team submissions from roster
    const teamSubmissions = mockRoster.flatMap(player =>
        mockGradeSubmissions.map(sub => ({
            ...sub,
            playerName: player.user.displayName,
            playerId: player.id,
        }))
    ).slice(0, 6)

    return (
        <div className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="rounded-full border border-[#ddd5c6] bg-white/92 p-1 shadow-sm">
                    <TabsTrigger
                        value="my"
                        className="rounded-full data-[state=active]:bg-[#458bd1] data-[state=active]:text-white"
                    >
                        My Submissions
                    </TabsTrigger>
                    <TabsTrigger
                        value="team"
                        className="rounded-full data-[state=active]:bg-[#458bd1] data-[state=active]:text-white"
                    >
                        Team Submissions
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="my" className="mt-6">
                    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                        <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                            <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">My Grade Submissions</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="px-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Course / Assessment</TableHead>
                                        <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Grade</TableHead>
                                        <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Evidence</TableHead>
                                        <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Status</TableHead>
                                        <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Submitted</TableHead>
                                        <TableHead className="pr-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {mockGradeSubmissions.map(submission => (
                                        <TableRow key={submission.id}>
                                            <TableCell className="px-6">
                                                <div>
                                                    <p className="font-medium text-slate-900">{submission.courseCode}</p>
                                                    <p className="text-sm text-slate-500">{submission.courseName}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-semibold">{submission.grade}</span>
                                            </TableCell>
                                            <TableCell>
                                                <Button variant="link" size="sm" className="p-0 h-auto text-sky-600">
                                                    <Paperclip className="h-3 w-3 mr-1" />
                                                    {submission.evidenceUrl}
                                                </Button>
                                            </TableCell>
                                            <TableCell>{getStatusBadge(submission.status)}</TableCell>
                                            <TableCell className="text-slate-500">{submission.submittedAt}</TableCell>
                                            <TableCell className="pr-6">
                                                <div className="flex items-center gap-1">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    {submission.status === 'pending' && (
                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                    {submission.status === 'rejected' && (
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    {/* Rejected submission detail */}
                    {mockGradeSubmissions.filter((s) => s.status === 'rejected').map(submission => (
                        <Card key={submission.id} className="rounded-[24px] border-rose-200 bg-rose-50/70 py-0 shadow-sm">
                            <CardContent className="p-4">
                                <div className="flex items-start gap-3">
                                    <div className="h-8 w-8 rounded-full bg-destructive/10 flex items-center justify-center">
                                        <span className="text-destructive text-lg">!</span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-destructive">Grade Rejected - {submission.courseCode}</p>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            {submission.rejectionReason}
                                        </p>
                                        <Button variant="outline" size="sm" className="mt-3 rounded-full border-[#ddd5c6] bg-white">
                                            Resubmit Evidence
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </TabsContent>

                <TabsContent value="team" className="mt-6">
                    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                        <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                            <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">Team Grade Submissions</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="px-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Player</TableHead>
                                        <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Course / Assessment</TableHead>
                                        <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Grade</TableHead>
                                        <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Status</TableHead>
                                        <TableHead className="pr-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Submitted</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {teamSubmissions.map((submission, idx) => (
                                        <TableRow key={`${submission.id}-${idx}`}>
                                            <TableCell className="px-6">
                                                <Link
                                                    href={TEAMS_ROUTES.playerDetail(submission.playerId)}
                                                    className="font-medium text-slate-900 transition-colors hover:text-sky-600"
                                                >
                                                    {submission.playerName}
                                                </Link>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium text-slate-900">{submission.courseCode}</p>
                                                    <p className="text-sm text-slate-500">{submission.courseName}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-semibold">{submission.grade}</span>
                                            </TableCell>
                                            <TableCell>{getStatusBadge(submission.status)}</TableCell>
                                            <TableCell className="pr-6 text-slate-500">{submission.submittedAt}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}
