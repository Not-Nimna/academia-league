'use client'

import { CheckCircle2, Eye, XCircle } from 'lucide-react'

import { Avatar, AvatarFallback } from '@/app/leagues/components/ui/avatar'
import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/leagues/components/ui/table'
import type { VerificationQueueItem } from '@/lib/features/leagues/types'

import type { ReviewAction } from './review-dialog'

interface VerificationQueueCardProps {
  queue: VerificationQueueItem[]
  isLoading: boolean
  onReview: (action: ReviewAction, submission: VerificationQueueItem) => void
}

const evidenceLabels: Record<string, string> = {
  'verify-1': 'Screenshot',
  'verify-2': 'PDF Upload',
  'verify-3': 'Screenshot',
  'verify-4': 'Photo',
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((segment) => segment.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function getEvidenceLabel(submission: VerificationQueueItem) {
  return evidenceLabels[submission.id] ?? 'View Evidence'
}

export function VerificationQueueCard({
  queue,
  isLoading,
  onReview,
}: VerificationQueueCardProps) {
  return (
    <Card className="gap-0 rounded-[24px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-7 py-5">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-[2rem] font-bold tracking-[-0.03em] text-slate-900">
            Pending Verification Queue
          </CardTitle>
          <span className="rounded-full bg-amber-100 px-4 py-1.5 text-lg font-semibold text-amber-700">
            {queue.length} pending
          </span>
        </div>
      </CardHeader>

      <CardContent className="px-0 py-0">
        <Table>
          <TableHeader>
            <TableRow className="border-[#efe8db]">
              <TableHead className="px-7 py-4 text-sm font-semibold tracking-[0.12em] text-slate-500">
                STUDENT
              </TableHead>
              <TableHead className="py-4 text-sm font-semibold tracking-[0.12em] text-slate-500">
                COURSE / ASSIGNMENT
              </TableHead>
              <TableHead className="py-4 text-sm font-semibold tracking-[0.12em] text-slate-500">
                GRADE
              </TableHead>
              <TableHead className="py-4 text-sm font-semibold tracking-[0.12em] text-slate-500">
                EVIDENCE
              </TableHead>
              <TableHead className="py-4 text-sm font-semibold tracking-[0.12em] text-slate-500">
                SUBMITTED
              </TableHead>
              <TableHead className="py-4 pr-7 text-right text-sm font-semibold tracking-[0.12em] text-slate-500">
                ACTIONS
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="px-7 py-8 text-center text-lg text-slate-500">
                  Loading verification queue...
                </TableCell>
              </TableRow>
            ) : queue.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="px-7 py-8 text-center text-lg text-slate-500">
                  Nothing is waiting for review right now.
                </TableCell>
              </TableRow>
            ) : (
              queue.map((submission) => (
                <TableRow key={submission.id} className="border-[#efe8db]">
                  <TableCell className="px-7 py-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-11 w-11 border border-[#ecf0f5] bg-[#f3f7fd]">
                        <AvatarFallback className="bg-[#f3f7fd] text-sm font-semibold text-[#458bd1]">
                          {getInitials(submission.studentName)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xl font-semibold tracking-[-0.02em] text-slate-900">
                        {submission.studentName}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <div>
                      <p className="text-xl font-semibold tracking-[-0.02em] text-slate-900">
                        {submission.course}
                      </p>
                      <p className="text-base text-slate-500">{submission.courseName}</p>
                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <span className="inline-flex rounded-full bg-[#eaf2ff] px-3 py-1 text-lg font-semibold text-[#458bd1]">
                      {submission.grade}
                    </span>
                  </TableCell>

                  <TableCell className="py-4">
                    <Button
                      variant="link"
                      className="h-auto p-0 text-lg font-semibold text-[#458bd1]"
                      onClick={() =>
                        window.open(submission.evidenceUrl, '_blank', 'noopener,noreferrer')
                      }
                    >
                      <Eye className="h-4 w-4" />
                      {getEvidenceLabel(submission)}
                    </Button>
                  </TableCell>

                  <TableCell className="py-4 text-lg text-slate-500">
                    {submission.submittedAt}
                  </TableCell>

                  <TableCell className="py-4 pr-7">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onReview('approve', submission)}
                        className="h-10 w-10 rounded-full bg-emerald-100 text-emerald-600 hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="h-5 w-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onReview('reject', submission)}
                        className="h-10 w-10 rounded-full bg-rose-100 text-rose-500 hover:bg-rose-100"
                      >
                        <XCircle className="h-5 w-5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
