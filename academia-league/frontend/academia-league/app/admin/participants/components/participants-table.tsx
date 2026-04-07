'use client'

import { MoreHorizontal } from 'lucide-react'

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
import type { Participant } from '@/lib/features/leagues/types'

interface ParticipantsTableProps {
  participants: Participant[]
  isLoading: boolean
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

function formatRole(role: Participant['role']) {
  return role.charAt(0).toUpperCase() + role.slice(1)
}

function getStatusTone(status: Participant['status']) {
  if (status === 'active') return 'bg-emerald-500'
  if (status === 'pending') return 'bg-amber-400'
  return 'bg-slate-400'
}

export function ParticipantsTable({
  participants,
  isLoading,
  onRemove,
}: ParticipantsTableProps) {
  return (
    <Card className="gap-0 rounded-[24px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-6 py-5">
        <CardTitle className="text-xl font-semibold tracking-[-0.02em] text-slate-900">
          League Participants
        </CardTitle>
      </CardHeader>

      <CardContent className="px-0 py-0">
        <Table>
          <TableHeader>
            <TableRow className="border-[#efe8db]">
              <TableHead className="px-6 py-4 text-sm font-semibold tracking-[0.12em] text-slate-500">
                PARTICIPANT
              </TableHead>
              <TableHead className="py-4 text-sm font-semibold tracking-[0.12em] text-slate-500">
                ROLE
              </TableHead>
              <TableHead className="py-4 text-sm font-semibold tracking-[0.12em] text-slate-500">
                STATUS
              </TableHead>
              <TableHead className="py-4 text-sm font-semibold tracking-[0.12em] text-slate-500">
                TEAM
              </TableHead>
              <TableHead className="py-4 text-sm font-semibold tracking-[0.12em] text-slate-500">
                JOINED
              </TableHead>
              <TableHead className="py-4 pr-6 text-right text-sm font-semibold tracking-[0.12em] text-slate-500">
                ACTIONS
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="px-6 py-8 text-center text-base text-slate-500">
                  Loading participants...
                </TableCell>
              </TableRow>
            ) : participants.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="px-6 py-8 text-center text-base text-slate-500">
                  No participants match the current filters.
                </TableCell>
              </TableRow>
            ) : (
              participants.map((participant) => (
                <TableRow key={participant.id} className="border-[#efe8db]">
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-11 w-11 border border-[#ecf0f5] bg-[#f3f7fd]">
                        <AvatarFallback className="bg-[#f3f7fd] text-sm font-semibold text-[#458bd1]">
                          {getInitials(participant.user?.displayName)}
                        </AvatarFallback>
                      </Avatar>

                      <div>
                        <p className="text-lg font-semibold text-slate-900">
                          {participant.user?.displayName ?? 'Unknown Participant'}
                        </p>
                        <p className="text-base text-slate-500">
                          {participant.user?.email ?? 'No email available'}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <span className="inline-flex items-center rounded-full border border-[#e7e1d6] bg-[#f7f3ea] px-3 py-1 text-sm font-semibold text-slate-500">
                      {formatRole(participant.role)}
                    </span>
                  </TableCell>

                  <TableCell className="py-4">
                    <span className="inline-flex items-center gap-2 text-lg text-slate-800">
                      <span className={`h-2.5 w-2.5 rounded-full ${getStatusTone(participant.status)}`} />
                      {formatRole(participant.status as Participant['role'])}
                    </span>
                  </TableCell>

                  <TableCell className="py-4 text-lg text-slate-800">
                    {participant.teamName ?? 'Unassigned'}
                  </TableCell>

                  <TableCell className="py-4 text-lg text-slate-500">
                    {participant.joinedAt}
                  </TableCell>

                  <TableCell className="py-4 pr-6 text-right">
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
