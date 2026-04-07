'use client'

import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Mail,
  RefreshCcw,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  XCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Button } from './button'
import { Input } from './input'
import { Badge } from './badge'
import { Avatar, AvatarFallback } from './avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './table'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './alert-dialog'
import { LEAGUES_API } from '@/lib/features/leagues'
import type {
  LeagueJoinRequest,
  Participant,
  ParticipantInvite,
} from '@/lib/features/leagues'
import { InviteParticipantDialog } from './invite-participant-dialog'
import { toast } from 'sonner'

interface ParticipantsTabProps {
  leagueId: string
  leagueName: string
}

export function ParticipantsTab({ leagueId, leagueName }: ParticipantsTabProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showInviteDialog, setShowInviteDialog] = useState(false)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [pendingInvites, setPendingInvites] = useState<ParticipantInvite[]>([])
  const [joinRequests, setJoinRequests] = useState<LeagueJoinRequest[]>([])
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null)
  const [showRemoveDialog, setShowRemoveDialog] = useState(false)
  const [isRefreshingInviteId, setIsRefreshingInviteId] = useState<string | null>(null)
  const [isResolvingRequestId, setIsResolvingRequestId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    void Promise.all([
      LEAGUES_API.getParticipants(leagueId),
      LEAGUES_API.getParticipantInvites(leagueId),
      LEAGUES_API.getLeagueJoinRequests(leagueId),
    ]).then(([participantItems, inviteItems, requestItems]) => {
      if (cancelled) return

      setParticipants(participantItems)
      setPendingInvites(inviteItems.filter((invite) => invite.status === 'pending'))
      setJoinRequests(requestItems.filter((request) => request.status === 'pending'))
    })

    return () => {
      cancelled = true
    }
  }, [leagueId])

  const stats = {
    totalMembers: participants.length,
    active: participants.filter((participant) => participant.status === 'active').length,
    pending: participants.filter((participant) => participant.status === 'pending').length,
    inactive: participants.filter(
      (participant) =>
        participant.status === 'inactive' || participant.status === 'blocked',
    ).length,
  }

  const filteredParticipants = participants.filter((participant) => {
    if (
      searchQuery &&
      !participant.user?.displayName.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false
    }
    if (statusFilter !== 'all' && participant.status !== statusFilter) return false
    return true
  })

  const formatDate = (value?: string) => {
    if (!value) return 'No expiry'
    return new Date(value).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const handleResendInvite = async (inviteId: string) => {
    setIsRefreshingInviteId(inviteId)

    try {
      const updatedInvite = await LEAGUES_API.resendParticipantInvite(leagueId, inviteId)
      setPendingInvites((current) =>
        current.map((invite) => (invite.id === inviteId ? updatedInvite : invite)),
      )
      toast.success(`Invite resent to ${updatedInvite.email}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not resend invite')
    } finally {
      setIsRefreshingInviteId(null)
    }
  }

  const handleResolveJoinRequest = async (
    requestId: string,
    action: 'approve' | 'reject',
  ) => {
    setIsResolvingRequestId(requestId)

    try {
      if (action === 'approve') {
        await LEAGUES_API.approveLeagueJoinRequest(leagueId, requestId)
        const refreshedParticipants = await LEAGUES_API.getParticipants(leagueId)
        setParticipants(refreshedParticipants)
        toast.success('Join request approved')
      } else {
        await LEAGUES_API.rejectLeagueJoinRequest(leagueId, requestId)
        toast.success('Join request declined')
      }

      setJoinRequests((current) => current.filter((request) => request.id !== requestId))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update join request')
    } finally {
      setIsResolvingRequestId(null)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Active</Badge>
        )
      case 'pending':
        return (
          <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Pending</Badge>
        )
      case 'blocked':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">Blocked</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">Pending Invites</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  Invitations already sent that are waiting on the participant.
                </p>
              </div>
              <Badge variant="outline">{pendingInvites.length}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingInvites.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending invitations right now.</p>
            ) : (
              pendingInvites.map((invite) => (
                <div key={invite.id} className="rounded-lg border border-border/70 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-primary" />
                        <p className="truncate font-medium text-sm">{invite.fullName}</p>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{invite.email}</p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Sent {formatDate(invite.sentAt)}. Expires {formatDate(invite.expiresAt)}.
                      </p>
                    </div>
                    <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">
                      Invite sent
                    </Badge>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleResendInvite(invite.id)}
                      disabled={isRefreshingInviteId === invite.id}
                    >
                      <RefreshCcw className="mr-2 h-4 w-4" />
                      {isRefreshingInviteId === invite.id ? 'Resending...' : 'Resend'}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">Join Requests</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  Review and approve participants asking to join this league.
                </p>
              </div>
              <Badge variant="outline">{joinRequests.length}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {joinRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No join requests are waiting for review.
              </p>
            ) : (
              joinRequests.map((request) => (
                <div key={request.id} className="rounded-lg border border-border/70 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-primary" />
                        <p className="truncate font-medium text-sm">
                          {request.requester?.displayName ?? 'Unknown participant'}
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {request.requester?.email ?? 'No email available'}
                      </p>
                      {request.note ? (
                        <p className="mt-2 text-sm text-muted-foreground">{request.note}</p>
                      ) : null}
                      <p className="mt-2 text-xs text-muted-foreground">
                        Requested {formatDate(request.createdAt)}
                      </p>
                    </div>
                    <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100">
                      Awaiting review
                    </Badge>
                  </div>
                  <div className="mt-3 flex flex-wrap justify-end gap-2">
                    <Button
                      size="sm"
                      onClick={() => void handleResolveJoinRequest(request.id, 'approve')}
                      disabled={isResolvingRequestId === request.id}
                    >
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      {isResolvingRequestId === request.id ? 'Saving...' : 'Approve'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void handleResolveJoinRequest(request.id, 'reject')}
                      disabled={isResolvingRequestId === request.id}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Decline
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{stats.totalMembers}</p>
            <p className="text-sm text-muted-foreground">Total Members</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{stats.active}</p>
            <p className="text-sm text-muted-foreground">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
            <p className="text-sm text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-muted-foreground">{stats.inactive}</p>
            <p className="text-sm text-muted-foreground">Inactive</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Participants in {leagueName}</CardTitle>
            <Button size="sm" onClick={() => setShowInviteDialog(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Invite User
            </Button>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search participants..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="pl-9"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32 bg-card">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="blocked">Blocked</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PARTICIPANT</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead>TEAM</TableHead>
                <TableHead>JOINED</TableHead>
                <TableHead>ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredParticipants.map((participant) => (
                <TableRow key={participant.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary/10 text-xs text-primary">
                          {participant.user?.displayName
                            .split(' ')
                            .map((name) => name[0])
                            .join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{participant.user?.displayName}</p>
                        <p className="text-xs text-muted-foreground">
                          {participant.user?.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(participant.status)}</TableCell>
                  <TableCell>{participant.teamName || 'Unassigned'}</TableCell>
                  <TableCell className="text-muted-foreground">{participant.joinedAt}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => {
                        setSelectedParticipant(participant)
                        setShowRemoveDialog(true)
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <InviteParticipantDialog
        open={showInviteDialog}
        onOpenChange={setShowInviteDialog}
        onSuccess={async (data) => {
          const invite = await LEAGUES_API.inviteParticipant(leagueId, data)
          setPendingInvites((current) => [invite, ...current])
          toast.success(`Invitation queued for ${leagueName}`)
        }}
      />

      <AlertDialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Participant?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{' '}
              <span className="font-semibold">{selectedParticipant?.user?.displayName}</span>{' '}
              from the league? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (selectedParticipant) {
                  setParticipants(
                    participants.filter((participant) => participant.id !== selectedParticipant.id),
                  )
                  toast.success(`${selectedParticipant.user?.displayName} removed`)
                }
              }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
