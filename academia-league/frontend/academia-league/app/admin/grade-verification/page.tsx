'use client'

import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { ADMIN_API } from '@/lib/features/admin/api'
import { useAdminVerification, useAdminWorkspace } from '@/lib/features/admin/hooks'
import type { VerificationQueueItem } from '@/lib/features/leagues/types'
import { ReviewDialog, type ReviewState } from './components/review-dialog'
import { ReviewHistoryCard } from './components/review-history-card'
import { VerificationQueueCard } from './components/verification-queue-card'
import { VerificationSummary } from './components/verification-summary'

export default function GradeVerificationPage() {
  const { selectedLeague } = useAdminWorkspace()
  const { history, isLoading, queue, refreshVerification } = useAdminVerification(
    selectedLeague?.id,
  )
  const [reviewState, setReviewState] = useState<ReviewState | null>(null)
  const [reviewNote, setReviewNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const stats = useMemo(
    () => ({
      pendingReview: queue.length,
      approved: history.filter((item) => item.status === 'approved').length,
      rejected: history.filter((item) => item.status === 'rejected').length,
      totalSubmissions: queue.length + history.length,
    }),
    [history, queue],
  )

  if (!selectedLeague) {
    return (
      <Card className="rounded-[28px] border border-[#ddd5c6] bg-white/88 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
        <CardContent className="px-6 py-10 text-sm text-slate-500">
          Create or select a league to review grade submissions.
        </CardContent>
      </Card>
    )
  }

  const handleOpenReview = (action: ReviewState['action'], submission: VerificationQueueItem) => {
    setReviewState({ action, submission })
    setReviewNote(submission.rejectionReason ?? '')
  }

  const handleCloseReview = () => {
    if (isSubmitting) return

    setReviewState(null)
    setReviewNote('')
  }

  const handleSubmitReview = async () => {
    if (!reviewState) return

    setIsSubmitting(true)

    try {
      if (reviewState.action === 'approve') {
        await ADMIN_API.approveSubmission(
          selectedLeague.id,
          reviewState.submission.id,
          reviewNote.trim() || undefined,
        )
        toast.success(`Approved evidence for ${reviewState.submission.studentName}`)
      } else {
        await ADMIN_API.rejectSubmission(
          selectedLeague.id,
          reviewState.submission.id,
          reviewNote.trim() || undefined,
        )
        toast.success(`Declined evidence for ${reviewState.submission.studentName}`)
      }

      handleCloseReview()
      await refreshVerification()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not submit review')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <VerificationSummary
        pendingReview={stats.pendingReview}
        approved={stats.approved}
        rejected={stats.rejected}
        totalSubmissions={stats.totalSubmissions}
      />

      <VerificationQueueCard
        queue={queue}
        isLoading={isLoading}
        onReview={handleOpenReview}
      />

      <ReviewHistoryCard history={history} isLoading={isLoading} />

      <ReviewDialog
        reviewState={reviewState}
        reviewNote={reviewNote}
        isSubmitting={isSubmitting}
        onReviewNoteChange={setReviewNote}
        onClose={handleCloseReview}
        onSubmit={() => void handleSubmitReview()}
      />
    </div>
  )
}
