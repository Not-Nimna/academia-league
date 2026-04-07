'use client'

import { AlertTriangle, CheckCircle2, Clock3, XCircle } from 'lucide-react'

import { Card, CardContent } from '@/app/leagues/components/ui/card'

interface VerificationSummaryProps {
  pendingReview: number
  approved: number
  rejected: number
  totalSubmissions: number
}

const summaryCards = [
  {
    key: 'pendingReview',
    label: 'Pending Review',
    tone: 'bg-amber-100 text-amber-600',
    valueClassName: 'text-slate-900',
    icon: Clock3,
  },
  {
    key: 'approved',
    label: 'Approved',
    tone: 'bg-emerald-100 text-emerald-600',
    valueClassName: 'text-slate-900',
    icon: CheckCircle2,
  },
  {
    key: 'rejected',
    label: 'Rejected',
    tone: 'bg-rose-100 text-rose-600',
    valueClassName: 'text-slate-900',
    icon: XCircle,
  },
  {
    key: 'totalSubmissions',
    label: 'Total Submissions',
    tone: 'bg-orange-100 text-orange-500',
    valueClassName: 'text-slate-900',
    icon: AlertTriangle,
  },
] as const

export function VerificationSummary({
  pendingReview,
  approved,
  rejected,
  totalSubmissions,
}: VerificationSummaryProps) {
  const values = { pendingReview, approved, rejected, totalSubmissions }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {summaryCards.map((card) => {
        const Icon = card.icon

        return (
          <Card
            key={card.key}
            className="gap-0 rounded-[20px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]"
          >
            <CardContent className="flex items-center gap-4 px-5 py-4">
              <span className={`flex h-12 w-12 items-center justify-center rounded-[16px] ${card.tone}`}>
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-lg text-slate-500">{card.label}</p>
                <p className={`text-[2rem] font-bold tracking-[-0.04em] ${card.valueClassName}`}>
                  {values[card.key]}
                </p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
