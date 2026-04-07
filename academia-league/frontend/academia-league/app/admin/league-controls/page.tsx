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

export default function LeagueControlsPage() {
  const { removeLeague, replaceLeague, selectedLeague } = useAdminWorkspace()
  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  if (!selectedLeague) {
    return (
      <Card className="rounded-[24px] border-[#e4ddd2] bg-white py-0">
        <CardContent className="px-7 py-8 text-lg text-slate-500">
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
            await ADMIN_API.exportLeague(selectedLeague.id)
          })
        }
        onExportJson={() =>
          void runControlAction('export-json', 'League export is ready as JSON.', async () => {
            await ADMIN_API.exportLeague(selectedLeague.id)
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
