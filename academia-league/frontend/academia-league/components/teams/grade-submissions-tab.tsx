'use client'

import { useState } from 'react'
import { Paperclip, Eye, Edit, Trash2 } from 'lucide-react'
import { Badge } from '@/lib/features/leagues/components/badge'
import { Button } from '@/lib/features/leagues/components/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/lib/features/leagues/components/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/lib/features/leagues/components/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/lib/features/leagues/components/tabs'
import {
  mockGradeSubmissions,
  mockRoster,
} from '@/lib/features/leagues/data/mock'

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
                <TabsList className="bg-card border border-border">
                    <TabsTrigger
                        value="my"
                        className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                    >
                        My Submissions
                    </TabsTrigger>
                    <TabsTrigger
                        value="team"
                        className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                    >
                        Team Submissions
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="my" className="mt-6">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">My Grade Submissions</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>COURSE / ASSESSMENT</TableHead>
                                        <TableHead>GRADE</TableHead>
                                        <TableHead>EVIDENCE</TableHead>
                                        <TableHead>STATUS</TableHead>
                                        <TableHead>SUBMITTED</TableHead>
                                        <TableHead>ACTIONS</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {mockGradeSubmissions.map(submission => (
                                        <TableRow key={submission.id}>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">{submission.courseCode}</p>
                                                    <p className="text-sm text-muted-foreground">{submission.courseName}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-semibold">{submission.grade}</span>
                                            </TableCell>
                                            <TableCell>
                                                <Button variant="link" size="sm" className="p-0 h-auto text-primary">
                                                    <Paperclip className="h-3 w-3 mr-1" />
                                                    {submission.evidenceUrl}
                                                </Button>
                                            </TableCell>
                                            <TableCell>{getStatusBadge(submission.status)}</TableCell>
                                            <TableCell className="text-muted-foreground">{submission.submittedAt}</TableCell>
                                            <TableCell>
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
                        <Card key={submission.id} className="border-destructive/30 bg-destructive/5">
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
                                        <Button variant="outline" size="sm" className="mt-3">
                                            Resubmit Evidence
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </TabsContent>

                <TabsContent value="team" className="mt-6">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">Team Grade Submissions</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>PLAYER</TableHead>
                                        <TableHead>COURSE / ASSESSMENT</TableHead>
                                        <TableHead>GRADE</TableHead>
                                        <TableHead>STATUS</TableHead>
                                        <TableHead>SUBMITTED</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {teamSubmissions.map((submission, idx) => (
                                        <TableRow key={`${submission.id}-${idx}`}>
                                            <TableCell>
                                                <span className="font-medium">{submission.playerName}</span>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <p className="font-medium">{submission.courseCode}</p>
                                                    <p className="text-sm text-muted-foreground">{submission.courseName}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-semibold">{submission.grade}</span>
                                            </TableCell>
                                            <TableCell>{getStatusBadge(submission.status)}</TableCell>
                                            <TableCell className="text-muted-foreground">{submission.submittedAt}</TableCell>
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
