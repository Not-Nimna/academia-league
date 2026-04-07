'use client'

import { Loader2 } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/app/leagues/components/ui/dialog'
import { Textarea } from '@/app/leagues/components/ui/textarea'
import type { VerificationQueueItem } from '@/lib/features/leagues/types'

export type ReviewAction = 'approve' | 'reject'

export interface ReviewState {
  action: ReviewAction
  submission: VerificationQueueItem
}

interface ReviewDialogProps {
  reviewState: ReviewState | null
  reviewNote: string
  isSubmitting: boolean
  onReviewNoteChange: (value: string) => void
  onClose: () => void
  onSubmit: () => void
}

export function ReviewDialog({
  reviewState,
  reviewNote,
  isSubmitting,
  onReviewNoteChange,
  onClose,
  onSubmit,
}: ReviewDialogProps) {
  return (
    <Dialog open={Boolean(reviewState)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-[24px] border-[#e4ddd2] bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold tracking-[-0.03em] text-slate-900">
            {reviewState?.action === 'approve'
              ? 'Approve evidence submission'
              : 'Decline evidence submission'}
          </DialogTitle>
          <DialogDescription className="text-lg text-slate-500">
            {reviewState
              ? `${reviewState.submission.studentName} submitted evidence for ${reviewState.submission.course}.`
              : 'Review the selected submission.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-[18px] border border-[#e8e1d4] bg-[#f7f3ea] px-5 py-4">
            <p className="text-xl font-semibold tracking-[-0.02em] text-slate-900">
              {reviewState?.submission.studentName}
            </p>
            <p className="text-lg text-slate-500">{reviewState?.submission.course}</p>
            <p className="mt-1 text-base text-slate-500">
              Grade: {reviewState?.submission.grade ?? 'Pending'} · Score:{' '}
              {reviewState?.submission.score ?? 0}
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="review-note" className="text-lg font-medium text-slate-500">
              Review Note
            </label>
            <Textarea
              id="review-note"
              value={reviewNote}
              onChange={(event) => onReviewNoteChange(event.target.value)}
              placeholder={
                reviewState?.action === 'approve'
                  ? 'Optional note for the participant'
                  : 'Optional reason the participant should see with this decline'
              }
              className="min-h-[140px] rounded-[16px] border-[#e5ddcf] bg-[#f7f3ea] text-lg shadow-none"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            disabled={isSubmitting}
            variant={reviewState?.action === 'approve' ? 'default' : 'destructive'}
            className="min-w-[200px]"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {reviewState?.action === 'approve' ? 'Approve Submission' : 'Decline Submission'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
