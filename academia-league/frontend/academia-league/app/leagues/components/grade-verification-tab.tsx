'use client'

import { CheckCircle, XCircle, Eye, FileText, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Button } from './button'
import { Badge } from './badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './table'
import { mockPendingVerifications, mockReviewHistory, mockVerificationStats } from '@/lib/features/leagues/data/mock'

/**
 * GradeVerificationTab - Admin interface for verifying grade submissions
 * 
 * TODO: Backend Integration
 * - GET /api/leagues/:leagueId/verifications/pending - Fetch pending verifications
 * - GET /api/leagues/:leagueId/verifications/history - Fetch review history
 * - PUT /api/leagues/:leagueId/verifications/:id/approve - Approve grade submission
 * - PUT /api/leagues/:leagueId/verifications/:id/reject - Reject grade submission
 * - GET /api/leagues/:leagueId/verifications/:id/evidence - Download evidence file
 */
export function GradeVerificationTab() {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Approved</Badge>
      case 'pending':
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">In Screening</Badge>
      case 'rejected':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Rejected</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Clock className="h-4 w-4 text-amber-600" />
              <span className="text-sm text-muted-foreground">Pending Review</span>
            </div>
            <p className="text-2xl font-bold text-amber-600">{mockVerificationStats.pendingReview}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm text-muted-foreground">Approved</span>
            </div>
            <p className="text-2xl font-bold text-green-600">{mockVerificationStats.approved}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <XCircle className="h-4 w-4 text-red-600" />
              <span className="text-sm text-muted-foreground">Rejected</span>
            </div>
            <p className="text-2xl font-bold text-red-600">{mockVerificationStats.rejected}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <FileText className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Total Submissions</span>
            </div>
            <p className="text-2xl font-bold">{mockVerificationStats.totalSubmissions}</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Verification Queue */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Pending Verification Queue</CardTitle>
            <Badge variant="outline" className="text-amber-600 border-amber-200">
              {mockPendingVerifications.length} Pending
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>STUDENT</TableHead>
                <TableHead>COURSE / ASSIGNMENT</TableHead>
                <TableHead>GRADE</TableHead>
                <TableHead>EVIDENCE</TableHead>
                <TableHead>SUBMITTED</TableHead>
                <TableHead>ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockPendingVerifications.map(verification => (
                <TableRow key={verification.id}>
                  <TableCell className="font-medium">{verification.studentName}</TableCell>
                  <TableCell>{verification.course}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{verification.grade}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="link" size="sm" className="p-0 h-auto text-primary">
                      <Eye className="h-3 w-3 mr-1" />
                      PDF Upload
                    </Button>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{verification.submittedAt}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50">
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50">
                        <XCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Recent Review History */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Recent Review History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>STUDENT</TableHead>
                <TableHead>COURSE / ASSIGNMENT</TableHead>
                <TableHead>GRADE</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead>REVIEWED</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockReviewHistory.map(review => (
                <TableRow key={review.id}>
                  <TableCell className="font-medium">{review.studentName}</TableCell>
                  <TableCell>{review.courseCode} - {review.courseName}</TableCell>
                  <TableCell>{review.grade}</TableCell>
                  <TableCell>{getStatusBadge(review.status)}</TableCell>
                  <TableCell className="text-muted-foreground">{review.reviewedAt}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

