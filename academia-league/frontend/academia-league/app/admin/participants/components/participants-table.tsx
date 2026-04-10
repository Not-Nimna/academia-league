'use client'

import { MoreHorizontal } from 'lucide-react'

import { Avatar, AvatarFallback } from '@/app/leagues/components/ui/avatar'
import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/leagues/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/leagues/components/ui/table'
import type { Participant, Team } from '@/lib/features/leagues/types'

interface ParticipantsTableProps {
  participants: Participant[]
  teams: Team[]
  isLoading: boolean
  onStatusChange: (participant: Participant, status: Participant['status']) => void
  onTeamChange: (participant: Participant, teamId: string) => void
  onTeamRoleChange: (participant: Participant, role: NonNullable<Participant['teamRole']>) => void
  onRemove: (participant: Participant) => void
}

function getInitials(name?: string) {
  if (!name) return 'NA'

  return name
    .split(' ')
    .map((segment) => segment.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function getStatusTone(status: Participant['status']) {
  if (status === 'active') return 'bg-emerald-500'
  if (status === 'pending') return 'bg-amber-400'
  return 'bg-slate-400'
}

export function ParticipantsTable({
  participants,
  teams,
  isLoading,
  onStatusChange,
  onTeamChange,
  onTeamRoleChange,
  onRemove,
}: ParticipantsTableProps) {
  return (
    <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <CardTitle className="text-lg font-semibold tracking-tight text-slate-900">
          League Participants
        </CardTitle>
      </CardHeader>

      <CardContent className="px-0 py-0">
        <Table>
          <TableHeader>
            <TableRow className="border-[#efe8db]">
              <TableHead className="px-5 py-3 text-xs font-semibold tracking-[0.12em] text-slate-500">
                PARTICIPANT
              </TableHead>
              <TableHead className="py-3 text-xs font-semibold tracking-[0.12em] text-slate-500">
                LEAGUE ROLE
              </TableHead>
              <TableHead className="py-3 text-xs font-semibold tracking-[0.12em] text-slate-500">
                TEAM ROLE
              </TableHead>
              <TableHead className="py-3 text-xs font-semibold tracking-[0.12em] text-slate-500">
                STATUS
              </TableHead>
              <TableHead className="py-3 text-xs font-semibold tracking-[0.12em] text-slate-500">
                TEAM
              </TableHead>
              <TableHead className="py-3 text-xs font-semibold tracking-[0.12em] text-slate-500">
                JOINED
              </TableHead>
              <TableHead className="py-3 pr-5 text-right text-xs font-semibold tracking-[0.12em] text-slate-500">
                ACTIONS
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="px-5 py-7 text-center text-sm text-slate-500">
                  Loading participants...
                </TableCell>
              </TableRow>
            ) : participants.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="px-5 py-7 text-center text-sm text-slate-500">
                  No participants match the current filters.
                </TableCell>
              </TableRow>
            ) : (
              participants.map((participant) => (
                <TableRow key={participant.id} className="border-[#efe8db]">
                  <TableCell className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border border-[#ecf0f5] bg-[#f3f7fd]">
                        <AvatarFallback className="bg-[#f3f7fd] text-sm font-semibold text-[#458bd1]">
                          {getInitials(participant.user?.displayName)}
                        </AvatarFallback>
                      </Avatar>

                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {participant.user?.displayName ?? 'Unknown Participant'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {participant.user?.email ?? 'No email available'}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        participant.role === 'admin'
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {participant.role === 'admin' ? 'League admin' : 'Member'}
                    </span>
                  </TableCell>

                  <TableCell className="py-3.5">
                    {participant.role === 'admin' ? (
                      <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        Owner
                      </span>
                    ) : (
                      <Select
                        value={participant.teamRole ?? 'member'}
                        onValueChange={(value) =>
                          onTeamRoleChange(participant, value as NonNullable<Participant['teamRole']>)
                        }
                      >
                        <SelectTrigger className="h-8 w-[120px] rounded-[10px] border-[#e7e1d6] bg-[#f7f3ea] text-xs font-semibold text-slate-600 shadow-none">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="captain">Captain</SelectItem>
                          <SelectItem value="member">Member</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </TableCell>

                  <TableCell className="py-3.5">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${getStatusTone(participant.status)}`} />
                      <Select
                        value={participant.status}
                        onValueChange={(value) =>
                          onStatusChange(participant, value as Participant['status'])
                        }
                      >
                        <SelectTrigger className="h-8 w-[120px] rounded-[10px] border-[#e7e1d6] bg-[#f7f3ea] text-xs font-semibold text-slate-600 shadow-none">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                          <SelectItem value="blocked">Blocked</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </TableCell>

                  <TableCell className="py-3.5 text-sm text-slate-800">
                    {participant.role === 'admin' ? (
                      'Owner'
                    ) : (
                      <Select
                        value={participant.teamId ?? 'unassigned'}
                        onValueChange={(value) => onTeamChange(participant, value)}
                      >
                        <SelectTrigger className="h-8 w-[170px] rounded-[10px] border-[#e7e1d6] bg-[#f7f3ea] text-xs font-semibold text-slate-600 shadow-none">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unassigned">Unassigned</SelectItem>
                          {teams.map((team) => (
                            <SelectItem key={team.id} value={team.id}>
                              {team.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </TableCell>

                  <TableCell className="py-3.5 text-sm text-slate-500">
                    {participant.joinedAt}
                  </TableCell>

                  <TableCell className="py-3.5 pr-5 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onRemove(participant)}
                      className="rounded-full text-slate-500 hover:bg-[#f3f7fd] hover:text-slate-800"
                    >
                      <MoreHorizontal className="h-5 w-5" />
                    </Button>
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
