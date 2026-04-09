'use client'

import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'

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
import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { ADMIN_API } from '@/lib/features/admin/api'
import { useAdminParticipants, useAdminWorkspace } from '@/lib/features/admin/hooks'
import { LEAGUES_API } from '@/lib/features/leagues/api'
import type { LeagueJoinRequest, Participant, ParticipantInvite, Team } from '@/lib/features/leagues/types'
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
  const [pendingInvites, setPendingInvites] = useState<ParticipantInvite[]>([])
  const [joinRequests, setJoinRequests] = useState<LeagueJoinRequest[]>([])
  const [teams, setTeams] = useState<Team[]>([])

  useEffect(() => {
    if (!selectedLeague) return

    let cancelled = false

    void ADMIN_API.getParticipantInvites(selectedLeague.id)
      .then((invites) => {
        if (!cancelled) {
          setPendingInvites(invites.filter((invite) => invite.status === 'pending'))
        }
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : 'Could not load invitations')
        }
      })

    void ADMIN_API.getLeagueJoinRequests(selectedLeague.id)
      .then((requests) => {
        if (!cancelled) {
          setJoinRequests(requests.filter((request) => request.status === 'pending'))
        }
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : 'Could not load join requests')
        }
      })

    void LEAGUES_API.getLeagueTeams(selectedLeague.id)
      .then((items) => {
        if (!cancelled) {
          setTeams(items)
        }
      })
      .catch((error) => {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : 'Could not load teams')
        }
      })

    return () => {
      cancelled = true
    }
  }, [selectedLeague])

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

      const matchesRole =
        roleFilter === 'all'
        || participant.role === roleFilter
        || (roleFilter === 'captain' && participant.teamRole === 'captain')
        || (roleFilter === 'member' && participant.role !== 'admin' && participant.teamRole !== 'captain')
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
      <Card className="rounded-[28px] border border-[#ddd5c6] bg-white/88 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
        <CardContent className="px-6 py-10 text-sm text-slate-500">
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

      {joinRequests.length > 0 ? (
        <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <CardContent className="px-5 py-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                  Pending Join Requests
                </h3>
                <p className="text-sm text-slate-500">
                  Review new participant requests for this league.
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                {joinRequests.length} pending
              </span>
            </div>

            <div className="space-y-2.5">
              {joinRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex flex-col gap-3 rounded-[14px] border border-[#efe8db] bg-[#faf7f0] px-4 py-3 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {request.requester?.displayName ?? 'Participant'}
                    </p>
                    <p className="text-sm text-slate-500">
                      {request.requester?.email ?? 'No email available'}
                    </p>
                    {request.note ? (
                      <p className="mt-1 text-sm text-slate-500">{request.note}</p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-[12px]"
                      onClick={() => {
                        void ADMIN_API.rejectLeagueJoinRequest(selectedLeague.id, request.id)
                          .then(() => {
                            setJoinRequests((current) =>
                              current.filter((item) => item.id !== request.id),
                            )
                            toast.success(`Declined ${request.requester?.displayName ?? 'request'}`)
                          })
                          .catch((error) => {
                            toast.error(
                              error instanceof Error ? error.message : 'Could not reject request',
                            )
                          })
                      }}
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      className="rounded-[12px] bg-[#458bd1] text-white hover:bg-[#3b7fbe]"
                      onClick={() => {
                        void ADMIN_API.approveLeagueJoinRequest(selectedLeague.id, request.id)
                          .then(() => {
                            setJoinRequests((current) =>
                              current.filter((item) => item.id !== request.id),
                            )
                            return ADMIN_API.getParticipants(selectedLeague.id)
                          })
                          .then((updatedParticipants) => {
                            setParticipants(updatedParticipants)
                            toast.success(`Approved ${request.requester?.displayName ?? 'request'}`)
                          })
                          .catch((error) => {
                            toast.error(
                              error instanceof Error ? error.message : 'Could not approve request',
                            )
                          })
                      }}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {pendingInvites.length > 0 ? (
        <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <CardContent className="px-5 py-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                  Pending Invites
                </h3>
                <p className="text-sm text-slate-500">
                  Resend outstanding invitations to participants who have not joined yet.
                </p>
              </div>
              <span className="rounded-full bg-[#f7f3ea] px-3 py-1 text-xs font-semibold text-slate-500">
                {pendingInvites.length} pending
              </span>
            </div>

            <div className="space-y-2.5">
              {pendingInvites.map((invite) => (
                <div
                  key={invite.id}
                  className="flex flex-col gap-3 rounded-[14px] border border-[#efe8db] bg-[#faf7f0] px-4 py-3 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{invite.fullName}</p>
                    <p className="text-sm text-slate-500">{invite.email}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">Sent {invite.sentAt}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        void ADMIN_API.resendParticipantInvite(selectedLeague.id, invite.id)
                          .then((updatedInvite) => {
                            setPendingInvites((current) =>
                              current.map((item) =>
                                item.id === invite.id ? updatedInvite : item,
                              ),
                            )
                            toast.success(`Invitation resent to ${invite.email}`)
                          })
                          .catch((error) => {
                            toast.error(
                              error instanceof Error
                                ? error.message
                                : 'Could not resend invitation',
                            )
                          })
                      }}
                    >
                      Resend
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      <ParticipantsTable
        participants={filteredParticipants}
        teams={teams}
        isLoading={isLoading}
        onStatusChange={(participant, status) => {
          if (participant.status === status) return

          void ADMIN_API.updateParticipantStatus(selectedLeague.id, participant.userId, status)
            .then((updatedParticipant) => {
              setParticipants((current) =>
                current.map((item) =>
                  item.id === participant.id
                    ? { ...item, status: updatedParticipant.status }
                    : item,
                ),
              )
              toast.success(`${participant.user?.displayName} status updated`)
            })
            .catch((error) => {
              toast.error(
                error instanceof Error ? error.message : 'Could not update participant status',
              )
            })
        }}
        onTeamChange={(participant, teamId) => {
          if (participant.role === 'admin') return

          void ADMIN_API.updateParticipantTeam(
            selectedLeague.id,
            participant.userId,
            teamId === 'unassigned' ? null : teamId,
          )
            .then(() => ADMIN_API.getParticipants(selectedLeague.id))
            .then((updatedParticipants) => {
              setParticipants(updatedParticipants)
              toast.success(`${participant.user?.displayName} team assignment updated`)
            })
            .catch((error) => {
              toast.error(
                error instanceof Error ? error.message : 'Could not update team assignment',
              )
            })
        }}
        onTeamRoleChange={(participant, role) => {
          if (participant.role === 'admin' || participant.teamRole === role) return

          void ADMIN_API.updateParticipantTeamRole(selectedLeague.id, participant.userId, role)
            .then(() => ADMIN_API.getParticipants(selectedLeague.id))
            .then((updatedParticipants) => {
              setParticipants(updatedParticipants)
              if (role === 'captain') {
                void LEAGUES_API.getLeagueTeams(selectedLeague.id).then(setTeams)
              }
              toast.success(`${participant.user?.displayName} is now ${role}`)
            })
            .catch((error) => {
              toast.error(
                error instanceof Error ? error.message : 'Could not update team role',
              )
            })
        }}
        onRemove={(participant) => setSelectedParticipant(participant)}
      />

      <InviteParticipantDialog
        open={showInviteDialog}
        onOpenChange={setShowInviteDialog}
        onSuccess={async (data) => {
          const invitation = await ADMIN_API.inviteParticipant(selectedLeague.id, data)
          setPendingInvites((current) => [invitation, ...current])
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

                void ADMIN_API.removeParticipant(selectedLeague.id, selectedParticipant.userId)
                  .then(() => {
                    setParticipants((current) =>
                      current.filter((participant) => participant.id !== selectedParticipant.id),
                    )
                    toast.success(`${selectedParticipant.user?.displayName} removed`)
                    setSelectedParticipant(null)
                  })
                  .catch((error) => {
                    toast.error(
                      error instanceof Error
                        ? error.message
                        : 'Could not remove participant',
                    )
                  })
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
