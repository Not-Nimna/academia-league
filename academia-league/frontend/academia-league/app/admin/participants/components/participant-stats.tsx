'use client'

import { Card, CardContent } from '@/app/leagues/components/ui/card'

interface ParticipantStatsProps {
  totalMembers: number
  active: number
  pending: number
  inactive: number
}

const statCards = [
  { key: 'totalMembers', label: 'Total Members', tone: 'text-slate-900' },
  { key: 'active', label: 'Active', tone: 'text-emerald-600' },
  { key: 'pending', label: 'Pending', tone: 'text-amber-500' },
  { key: 'inactive', label: 'Inactive', tone: 'text-slate-500' },
] as const

export function ParticipantStats({
  totalMembers,
  active,
  pending,
  inactive,
}: ParticipantStatsProps) {
  const values = { totalMembers, active, pending, inactive }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {statCards.map((stat) => (
        <Card
          key={stat.key}
          className="gap-0 rounded-[20px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]"
        >
          <CardContent className="px-5 py-4">
            <p className="text-lg text-slate-500">{stat.label}</p>
            <p className={`mt-1 text-[2rem] font-bold tracking-[-0.04em] ${stat.tone}`}>
              {values[stat.key]}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
