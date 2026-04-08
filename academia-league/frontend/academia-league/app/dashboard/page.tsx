'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { LeagueCard } from '@/app/leagues/components/browse/league-card'
import { LEAGUES_API } from '@/lib/features/leagues/api'
import type { League } from '@/lib/features/leagues/types'

export default function DashboardPage() {
  const router = useRouter()
  const [joinedLeagues, setJoinedLeagues] = useState<League[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    void LEAGUES_API.getLeagues()
      .then((items) => {
        if (!cancelled) {
          setJoinedLeagues(items.filter((league) => Boolean(league.myRole)))
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-6 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">
          Your joined leagues live here. Open one to continue into your participant flow.
        </p>
      </div>

      {isLoading ? (
        <Card className="rounded-[18px] border-[#e4ddd2] bg-white py-0">
          <CardContent className="px-5 py-6 text-sm text-slate-500">
            Loading your leagues...
          </CardContent>
        </Card>
      ) : joinedLeagues.length === 0 ? (
        <Card className="rounded-[18px] border-[#e4ddd2] bg-white py-0">
          <CardContent className="px-5 py-6 text-sm text-slate-500">
            You have not joined any leagues yet. Head to the leagues page to find one.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {joinedLeagues.map((league) => (
            <LeagueCard
              key={league.id}
              league={league}
              actionLabel="Open Dashboard"
              onClick={() => router.push('/teams')}
            />
          ))}
        </div>
      )}
    </div>
  )
}
