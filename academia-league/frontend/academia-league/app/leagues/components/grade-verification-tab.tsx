'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle, Clock, Eye, FileText, Loader2, XCircle } from 'lucide-react'

import { LEAGUES_API } from '@/lib/features/leagues'
import type { VerificationQueueItem } from '@/lib/features/leagues'
import { toast } from 'sonner'

import { Badge } from './badge'
import { Button } from './button'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './table'
import { Textarea } from './textarea'

interface GradeVerificationTabProps {
  leagueId: string
  leagueName: string
}

type ReviewAction = 'approve' | 'reject'

interface ReviewState {
  action: ReviewAction
  submission: VerificationQueueItem
}

function formatSubmittedAt(value: string) {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function StatusBadge({ status }: { status: VerificationQueueItem['status'] }) {
  if (status === 'approved') {
    return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Approved</Badge>
  }

  if (status === 'rejected') {
    return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Rejected</Badge>
  }

  return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">In Screening</Badge>
}

export function GradeVerificationTab({ leagueId, leagueName }: GradeVerificationTabProps) {
  const [queue, setQueue] = useState<VerificationQueueItem[]>([])
  const [history, setHistory] = useState<VerificationQueueItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [reviewState, setReviewState] = useState<ReviewState | null>(null)
  const [reviewNote, setReviewNote] = useState('')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)

  const loadSubmissions = useCallback(async () => {
    setIsLoading(true)
    try {
      const [pendingItems, reviewedItems] = await Promise.all([
        LEAGUES_API.getVerificationQueue(leagueId),
        LEAGUES_API.getVerificationHistory(leagueId),
      ])
      setQueue(pendingItems)
      setHistory(reviewedItems)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load verification queue')
    } finally {
      setIsLoading(false)
    }
  }, [leagueId])

  useEffect(() => {
    void loadSubmissions()
  }, [loadSubmissions])

  const stats = useMemo(() => {
    const approved = history.filter((item) => item.status === 'approved').length
    const rejected = history.filter((item) => item.status === 'rejected').length

    return {
      pendingReview: queue.length,
      approved,
      rejected,
      totalSubmissions: queue.length + history.length,
    }
  }, [history, queue])

  const openReviewDialog = (action: ReviewAction, submission: VerificationQueueItem) => {
    setReviewState({ action, submission })
    setReviewNote(submission.rejectionReason ?? '')
  }

  const closeReviewDialog = () => {
    if (isSubmittingReview) return
    setReviewState(null)
    setReviewNote('')
  }

  const submitReview = async () => {
    if (!reviewState) return

    setIsSubmittingReview(true)
    try {
      if (reviewState.action === 'approve') {
        await LEAGUES_API.approveSubmission(leagueId, reviewState.submission.id, reviewNote.trim() || undefined)
        toast.success(`Approved evidence for ${reviewState.submission.studentName}`)
      } else {
        await LEAGUES_API.rejectSubmission(leagueId, reviewState.submission.id, reviewNote.trim() || undefined)
        toast.success(`Declined evidence for ${reviewState.submission.studentName}`)
      }

      closeReviewDialog()
      await loadSubmissions()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not submit review')
    } finally {
      setIsSubmittingReview(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="mb-1 flex items-center justify-center gap-2">
              <Clock className="h-4 w-4 text-amber-600" />
              <span className="text-sm text-muted-foreground">Pending Review</span>
            </div>
            <p className="text-2xl font-bold text-amber-600">{stats.pendingReview}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="mb-1 flex items-center justify-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm text-muted-foreground">Approved</span>
            </div>
            <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="mb-1 flex items-center justify-center gap-2">
              <XCircle className="h-4 w-4 text-red-600" />
              <span className="text-sm text-muted-foreground">Rejected</span>
            </div>
            <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="mb-1 flex items-center justify-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Total Submissions</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalSubmissions}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Pending Verification Queue</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Review evidence links for {leagueName} and notify participants as you approve or decline them.
              </p>
            </div>
            <Badge variant="outline" className="border-amber-200 text-amber-600">
              {queue.length} Pending
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 p-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading verification queue...
            </div>
          ) : queue.length === 0 ? (
            <div className="p-6 text-sm text-muted-foreground">
              No evidence submissions are waiting for review right now.
            </div>
          ) : (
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
                {queue.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell className="font-medium">{submission.studentName}</TableCell>
                    <TableCell>{submission.course}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{submission.grade}</Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="link"
                        size="sm"
                        className="h-auto p-0 text-primary"
                        onClick={() => window.open(submission.evidenceUrl, '_blank', 'noopener,noreferrer')}
                      >
                        <Eye className="mr-1 h-3 w-3" />
                        Open evidence
                      </Button>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatSubmittedAt(submission.submittedAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-green-600 hover:bg-green-50 hover:text-green-700"
                          onClick={() => openReviewDialog('approve', submission)}
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => openReviewDialog('reject', submission)}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Recent Review History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 text-sm text-muted-foreground">Loading review history...</div>
          ) : history.length === 0 ? (
            <div className="p-6 text-sm text-muted-foreground">
              No reviewed submissions yet.
            </div>
          ) : (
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
                {history.map((submission) => (
                  <TableRow key={submission.id}>
                    <TableCell className="font-medium">{submission.studentName}</TableCell>
                    <TableCell>{submission.course}</TableCell>
                    <TableCell>{submission.grade}</TableCell>
                    <TableCell>
                      <StatusBadge status={submission.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {submission.reviewedAt ? formatSubmittedAt(submission.reviewedAt) : 'Pending'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(reviewState)} onOpenChange={(open) => !open && closeReviewDialog()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {reviewState?.action === 'approve' ? 'Approve evidence submission' : 'Decline evidence submission'}
            </DialogTitle>
            <DialogDescription>
              {reviewState
                ? `${reviewState.submission.studentName} submitted evidence for ${reviewState.submission.course}. This decision will notify the participant.`
                : 'Review this submission.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="rounded-lg border bg-muted/30 p-3 text-sm">
              <p className="font-medium text-foreground">{reviewState?.submission.studentName}</p>
              <p className="text-muted-foreground">{reviewState?.submission.course}</p>
              <p className="mt-1 text-muted-foreground">
                Score: {reviewState?.submission.score ?? 0} | Grade: {reviewState?.submission.grade ?? 'Pending'}
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="review-note" className="text-sm font-medium text-foreground">
                Review note
              </label>
              <Textarea
                id="review-note"
                value={reviewNote}
                onChange={(event) => setReviewNote(event.target.value)}
                placeholder={
                  reviewState?.action === 'approve'
                    ? 'Optional note for the participant'
                    : 'Optional reason the participant should see with this decline'
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeReviewDialog} disabled={isSubmittingReview}>
              Cancel
            </Button>
            <Button
              onClick={() => void submitReview()}
              disabled={isSubmittingReview}
              variant={reviewState?.action === 'approve' ? 'default' : 'destructive'}
            >
              {isSubmittingReview ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {reviewState?.action === 'approve' ? 'Approve Submission' : 'Decline Submission'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
