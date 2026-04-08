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
    <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <CardTitle className="text-lg font-semibold tracking-tight text-slate-900">
          Recent Review History
        </CardTitle>
      </CardHeader>

      <CardContent className="px-0 py-0">
        <Table>
          <TableHeader>
            <TableRow className="border-[#efe8db]">
              <TableHead className="px-5 py-3 text-xs font-semibold tracking-[0.12em] text-slate-500">
                STUDENT
              </TableHead>
              <TableHead className="py-3 text-xs font-semibold tracking-[0.12em] text-slate-500">
                COURSE / ASSIGNMENT
              </TableHead>
              <TableHead className="py-3 text-xs font-semibold tracking-[0.12em] text-slate-500">
                GRADE
              </TableHead>
              <TableHead className="py-3 text-xs font-semibold tracking-[0.12em] text-slate-500">
                DECISION
              </TableHead>
              <TableHead className="py-3 pr-5 text-xs font-semibold tracking-[0.12em] text-slate-500">
                REVIEWED
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="px-5 py-7 text-center text-sm text-slate-500">
                  Loading review history...
                </TableCell>
              </TableRow>
            ) : history.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="px-5 py-7 text-center text-sm text-slate-500">
                  No reviewed submissions yet.
                </TableCell>
              </TableRow>
            ) : (
              history.map((submission) => (
                <TableRow key={submission.id} className="border-[#efe8db]">
                  <TableCell className="px-5 py-3.5 text-sm font-semibold text-slate-900">
                    {submission.studentName}
                  </TableCell>
                  <TableCell className="py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {submission.course}
                      </p>
                      <p className="text-xs text-slate-500">{submission.courseName}</p>
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 text-sm font-semibold text-slate-900">
                    {submission.grade}
                  </TableCell>
                  <TableCell className="py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getDecisionClassName(submission.status)}`}
                    >
                      {submission.status === 'approved' ? 'Approved' : 'Rejected'}
                    </span>
                  </TableCell>
                  <TableCell className="py-3.5 pr-5 text-sm text-slate-500">
                    {submission.reviewedBy
                      ? `${submission.reviewedBy} · ${submission.reviewedAt}`
                      : 'Pending'}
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
