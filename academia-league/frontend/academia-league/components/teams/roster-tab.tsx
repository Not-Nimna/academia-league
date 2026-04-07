'use client'

import { Badge } from '@/lib/features/leagues/components/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/lib/features/leagues/components/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/lib/features/leagues/components/table'
import { mockRoster } from '@/lib/features/leagues/data/mock'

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

export function RosterTab() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Team Roster</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>PLAYER</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead>COURSE LOAD</TableHead>
              <TableHead>WORTH</TableHead>
              <TableHead>POINTS</TableHead>
              <TableHead>GRADE STATUS</TableHead>
              <TableHead>LAST UPDATE</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockRoster.map((player) => (
              <TableRow key={player.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{player.user.displayName}</p>
                    <p className="text-sm text-muted-foreground">{player.user.email}</p>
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
                <TableCell className="text-muted-foreground">{player.lastUpdate}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
