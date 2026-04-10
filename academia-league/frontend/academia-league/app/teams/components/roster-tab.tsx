'use client'

import Link from "next/link";
import { useEffect, useState } from "react";

import { Badge } from "@/app/leagues/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/leagues/components/ui/table";
import type { RosterMember } from "@/lib/features/leagues/types";
import { getRosterForLeague } from "@/lib/features/roster/api";
import { TEAMS_ROUTES } from "@/lib/features/teams/constants";

function statusBadgeClassName(status: string) {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-700 hover:bg-green-100'
    case 'bench':
      return 'bg-amber-100 text-amber-700 hover:bg-amber-100'
    default:
      return 'bg-slate-100 text-slate-700 hover:bg-slate-100'
  }
}

function gradeBadgeClassName(status: string) {
  switch (status) {
    case 'approved':
      return 'bg-green-100 text-green-700 hover:bg-green-100'
    case 'pending':
      return 'bg-amber-100 text-amber-700 hover:bg-amber-100'
    case 'rejected':
      return 'bg-red-100 text-red-700 hover:bg-red-100'
    default:
      return 'bg-slate-100 text-slate-700 hover:bg-slate-100'
  }
}

type RosterTabProps = {
  leagueId: string
}

export function RosterTab({ leagueId }: RosterTabProps) {
  const [roster, setRoster] = useState<RosterMember[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    void getRosterForLeague(leagueId)
      .then((items) => {
        if (cancelled) {
          return
        }

        setRoster(items)
        setError(null)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) {
          return
        }

        setError(err instanceof Error ? err.message : 'Could not load team roster')
        setRoster([])
        setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [leagueId])

  return (
    <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
      <CardHeader className="border-b border-slate-200/80 px-6 py-5">
        <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900">Team Roster</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="px-6 py-10 text-sm text-slate-500">Loading roster...</div>
        ) : error ? (
          <div className="px-6 py-10 text-sm text-rose-600">{error}</div>
        ) : roster.length === 0 ? (
          <div className="px-6 py-10 text-sm text-slate-500">
            No roster entries were found for your team in this league.
          </div>
        ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="px-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Player</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Status</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Course Load</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Worth</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Points</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Grade Status</TableHead>
              <TableHead className="pr-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Last Update</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roster.map((player) => (
              <TableRow key={player.id}>
                <TableCell className="px-6">
                  <div>
                    <Link
                      href={TEAMS_ROUTES.playerDetail(player.userId)}
                      className="font-medium text-slate-900 transition-colors hover:text-sky-600"
                    >
                      {player.user.displayName}
                    </Link>
                    <p className="text-sm text-slate-500">{player.user.email}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={statusBadgeClassName(player.status)}>
                    {player.status}
                  </Badge>
                </TableCell>
                <TableCell>{player.courseLoad}</TableCell>
                <TableCell>${player.worth}</TableCell>
                <TableCell>{player.points}</TableCell>
                <TableCell>
                  <Badge className={gradeBadgeClassName(player.gradeStatus)}>
                    {player.gradeStatus}
                  </Badge>
                </TableCell>
                <TableCell className="pr-6 text-slate-500">{player.lastUpdate}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        )}
      </CardContent>
    </Card>
  )
}
