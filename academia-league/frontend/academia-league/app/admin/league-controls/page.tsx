'use client'

import { useState } from 'react'
import { toast } from 'sonner'

import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { ADMIN_API } from '@/lib/features/admin/api'
import { useAdminWorkspace } from '@/lib/features/admin/hooks'

import { DeleteLeagueDialog } from '../create-new-league/components/delete-league-dialog'
import { ControlActionsGrid } from './components/control-actions-grid'
import { DangerZoneCard } from './components/danger-zone-card'
import { LeagueStatusCard } from './components/league-status-card'

function slugifyLeagueName(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

function toCsvRow(values: Array<string | number | null | undefined>) {
  return values
    .map((value) => {
      const normalized = value === null || value === undefined ? '' : String(value)
      const escaped = normalized.replace(/"/g, '""')
      return `"${escaped}"`
    })
    .join(',')
}

function asCsvValue(value: unknown): string | number | null | undefined {
  if (
    typeof value === 'string'
    || typeof value === 'number'
    || value === null
    || value === undefined
  ) {
    return value
  }

  return JSON.stringify(value)
}

function buildLeagueExportCsv(exportPayload: Record<string, unknown>) {
  const sections: string[] = []
  const league = (exportPayload.league as Record<string, unknown> | null) ?? null
  const memberships = Array.isArray(exportPayload.memberships)
    ? (exportPayload.memberships as Array<Record<string, unknown>>)
    : []
  const teams = Array.isArray(exportPayload.teams)
    ? (exportPayload.teams as Array<Record<string, unknown>>)
    : []
  const players = Array.isArray(exportPayload.players)
    ? (exportPayload.players as Array<Record<string, unknown>>)
    : []
  const activity = Array.isArray(exportPayload.activity)
    ? (exportPayload.activity as Array<Record<string, unknown>>)
    : []

  if (league) {
    sections.push('League')
    sections.push(toCsvRow(['id', 'name', 'status', 'visibility', 'start_date', 'end_date']))
    sections.push(
      toCsvRow([
        asCsvValue(league.id),
        asCsvValue(league.name),
        asCsvValue(league.status),
        asCsvValue(league.visibility),
        asCsvValue(league.start_date),
        asCsvValue(league.end_date),
      ]),
    )
  }

  if (memberships.length > 0) {
    sections.push('')
    sections.push('Memberships')
    sections.push(toCsvRow(['user_id', 'role', 'status', 'joined_at']))
    memberships.forEach((membership) => {
      sections.push(
        toCsvRow([
          asCsvValue(membership.user_id),
          asCsvValue(membership.role),
          asCsvValue(membership.status),
          asCsvValue(membership.joined_at),
        ]),
      )
    })
  }

  if (teams.length > 0) {
    sections.push('')
    sections.push('Teams')
    sections.push(toCsvRow(['id', 'name', 'owner_id', 'budget_remaining', 'total_points']))
    teams.forEach((team) => {
      sections.push(
        toCsvRow([
          asCsvValue(team.id),
          asCsvValue(team.name),
          asCsvValue(team.owner_id),
          asCsvValue(team.budget_remaining),
          asCsvValue(team.total_points),
        ]),
      )
    })
  }

  if (players.length > 0) {
    sections.push('')
    sections.push('Players')
    sections.push(toCsvRow(['id', 'user_id', 'valuation', 'total_points', 'created_at']))
    players.forEach((player) => {
      sections.push(
        toCsvRow([
          asCsvValue(player.id),
          asCsvValue(player.user_id),
          asCsvValue(player.valuation),
          asCsvValue(player.total_points),
          asCsvValue(player.created_at),
        ]),
      )
    })
  }

  if (activity.length > 0) {
    sections.push('')
    sections.push('Activity')
    sections.push(toCsvRow(['id', 'actor_id', 'action', 'entity_type', 'entity_id', 'created_at']))
    activity.forEach((entry) => {
      sections.push(
        toCsvRow([
          asCsvValue(entry.id),
          asCsvValue(entry.actor_id),
          asCsvValue(entry.action),
          asCsvValue(entry.entity_type),
          asCsvValue(entry.entity_id),
          asCsvValue(entry.created_at),
        ]),
      )
    })
  }

  return sections.join('\n')
}

export default function LeagueControlsPage() {
  const { removeLeague, replaceLeague, selectedLeague } = useAdminWorkspace()
  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  if (!selectedLeague) {
    return (
      <Card className="rounded-[28px] border border-[#ddd5c6] bg-white/88 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
        <CardContent className="px-6 py-10 text-sm text-slate-500">
          Create or select a league to manage control actions.
        </CardContent>
      </Card>
    )
  }

  const runControlAction = async (
    actionKey: string,
    successMessage: string,
    action: () => Promise<void>,
  ) => {
    setBusyAction(actionKey)

    try {
      await action()
      toast.success(successMessage)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update league controls')
    } finally {
      setBusyAction(null)
    }
  }

  return (
    <div className="space-y-6">
      <LeagueStatusCard league={selectedLeague} />

      <ControlActionsGrid
        busyAction={busyAction}
        onLock={() =>
          void runControlAction('lock', `${selectedLeague.name} is now locked.`, async () => {
            const updatedLeague = await ADMIN_API.lockLeague(selectedLeague.id)
            replaceLeague(updatedLeague)
          })
        }
        onArchive={() =>
          void runControlAction(
            'archive',
            `${selectedLeague.name} was archived successfully.`,
            async () => {
              const updatedLeague = await ADMIN_API.archiveLeague(selectedLeague.id)
              replaceLeague(updatedLeague)
            },
          )
        }
        onExportCsv={() =>
          void runControlAction('export-csv', 'League export is ready as CSV.', async () => {
            const exportPayload = await ADMIN_API.exportLeague(selectedLeague.id)
            triggerDownload(
              `${slugifyLeagueName(selectedLeague.name) || 'league'}-export.csv`,
              buildLeagueExportCsv(exportPayload),
              'text/csv;charset=utf-8',
            )
          })
        }
        onExportJson={() =>
          void runControlAction('export-json', 'League export is ready as JSON.', async () => {
            const exportPayload = await ADMIN_API.exportLeague(selectedLeague.id)
            triggerDownload(
              `${slugifyLeagueName(selectedLeague.name) || 'league'}-export.json`,
              JSON.stringify(exportPayload, null, 2),
              'application/json;charset=utf-8',
            )
          })
        }
        onReset={() =>
          void runControlAction('reset', `${selectedLeague.name} was reset.`, async () => {
            await ADMIN_API.resetLeague(selectedLeague.id)
          })
        }
      />

      <DangerZoneCard onDelete={() => setShowDeleteDialog(true)} />

      <DeleteLeagueDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        leagueName={selectedLeague.name}
        onConfirm={async () => {
          await ADMIN_API.deleteLeague(selectedLeague.id)
          removeLeague(selectedLeague.id)
        }}
      />
    </div>
  )
}
