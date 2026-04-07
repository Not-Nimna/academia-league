'use client'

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

interface ReviewHistoryCardProps {
  history: VerificationQueueItem[]
  isLoading: boolean
}

function getDecisionClassName(status: VerificationQueueItem['status']) {
  if (status === 'approved') return 'bg-emerald-100 text-emerald-700'
  if (status === 'rejected') return 'bg-rose-100 text-rose-600'
  return 'bg-amber-100 text-amber-700'
}

export function ReviewHistoryCard({ history, isLoading }: ReviewHistoryCardProps) {
  return (
    <Card className="gap-0 rounded-[24px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-7 py-5">
        <CardTitle className="text-[2rem] font-bold tracking-[-0.03em] text-slate-900">
          Recent Review History
        </CardTitle>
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
                DECISION
              </TableHead>
              <TableHead className="py-4 pr-7 text-sm font-semibold tracking-[0.12em] text-slate-500">
                REVIEWED
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="px-7 py-8 text-center text-lg text-slate-500">
                  Loading review history...
                </TableCell>
              </TableRow>
            ) : history.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="px-7 py-8 text-center text-lg text-slate-500">
                  No reviewed submissions yet.
                </TableCell>
              </TableRow>
            ) : (
              history.map((submission) => (
                <TableRow key={submission.id} className="border-[#efe8db]">
                  <TableCell className="px-7 py-4 text-xl font-semibold tracking-[-0.02em] text-slate-900">
                    {submission.studentName}
                  </TableCell>
                  <TableCell className="py-4">
                    <div>
                      <p className="text-xl font-semibold tracking-[-0.02em] text-slate-900">
                        {submission.course}
                      </p>
                      <p className="text-base text-slate-500">{submission.courseName}</p>
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-xl font-semibold text-slate-900">
                    {submission.grade}
                  </TableCell>
                  <TableCell className="py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-lg font-semibold ${getDecisionClassName(submission.status)}`}
                    >
                      {submission.status === 'approved' ? 'Approved' : 'Rejected'}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 pr-7 text-lg text-slate-500">
                    {submission.reviewedBy ? `${submission.reviewedBy} · ${submission.reviewedAt}` : 'Pending'}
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
