'use client'

import { useMemo, useState } from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/app/leagues/components/ui/alert-dialog'
import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { ADMIN_API } from '@/lib/features/admin/api'
import { useAdminParticipants, useAdminWorkspace } from '@/lib/features/admin/hooks'
import type { Participant } from '@/lib/features/leagues/types'
import { toast } from 'sonner'

import { InviteParticipantDialog } from '../create-new-league/components/invite-participant-dialog'
import { ParticipantStats } from './components/participant-stats'
import { ParticipantsTable } from './components/participants-table'
import { ParticipantsToolbar } from './components/participants-toolbar'

export default function ParticipantsPage() {
  const { selectedLeague } = useAdminWorkspace()
  const { participants, isLoading, setParticipants } = useAdminParticipants(selectedLeague?.id)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showInviteDialog, setShowInviteDialog] = useState(false)
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null)

  const filteredParticipants = useMemo(() => {
    return participants.filter((participant) => {
      const normalizedSearch = searchQuery.trim().toLowerCase()
      const matchesSearch = normalizedSearch
        ? [
            participant.user?.displayName,
            participant.user?.email,
            participant.teamName,
          ]
            .filter(Boolean)
            .some((value) => value?.toLowerCase().includes(normalizedSearch))
        : true

      const matchesRole = roleFilter === 'all' || participant.role === roleFilter
      const matchesStatus =
        statusFilter === 'all'
        || participant.status === statusFilter
        || (statusFilter === 'inactive' && participant.status === 'blocked')

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [participants, roleFilter, searchQuery, statusFilter])

  const stats = useMemo(
    () => ({
      totalMembers: participants.length,
      active: participants.filter((participant) => participant.status === 'active').length,
      pending: participants.filter((participant) => participant.status === 'pending').length,
      inactive: participants.filter(
        (participant) =>
          participant.status === 'inactive' || participant.status === 'blocked',
      ).length,
    }),
    [participants],
  )

  if (!selectedLeague) {
    return (
      <Card className="rounded-[24px] border-[#e4ddd2] bg-white py-0">
        <CardContent className="px-7 py-8 text-lg text-slate-500">
          Create or select a league to manage participants.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <ParticipantsToolbar
        searchQuery={searchQuery}
        roleFilter={roleFilter}
        statusFilter={statusFilter}
        onSearchChange={setSearchQuery}
        onRoleChange={setRoleFilter}
        onStatusChange={setStatusFilter}
        onInvite={() => setShowInviteDialog(true)}
      />

      <ParticipantStats
        totalMembers={stats.totalMembers}
        active={stats.active}
        pending={stats.pending}
        inactive={stats.inactive}
      />

      <ParticipantsTable
        participants={filteredParticipants}
        isLoading={isLoading}
        onRemove={(participant) => setSelectedParticipant(participant)}
      />

      <InviteParticipantDialog
        open={showInviteDialog}
        onOpenChange={setShowInviteDialog}
        onSuccess={async (data) => {
          await ADMIN_API.inviteParticipant(selectedLeague.id, data)
        }}
      />

      <AlertDialog
        open={Boolean(selectedParticipant)}
        onOpenChange={(open) => !open && setSelectedParticipant(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove participant?</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedParticipant?.user?.displayName ?? 'This participant'} will be removed from{' '}
              {selectedLeague.name}. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (!selectedParticipant) return

                setParticipants((current) =>
                  current.filter((participant) => participant.id !== selectedParticipant.id),
                )
                toast.success(`${selectedParticipant.user?.displayName} removed`)
                setSelectedParticipant(null)
              }}
            >
              Remove Participant
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
