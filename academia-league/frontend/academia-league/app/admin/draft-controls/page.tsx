'use client'

import { useState } from 'react'
import { toast } from 'sonner'

import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { ADMIN_API } from '@/lib/features/admin/api'
import { useAdminDraftSettings, useAdminWorkspace } from '@/lib/features/admin/hooks'

import { DraftActionGrid } from './components/draft-action-grid'
import { DraftStatusBanner } from './components/draft-status-banner'

export default function DraftControlsPage() {
  const { selectedLeague } = useAdminWorkspace()
  const { draftSettings, refreshDraftSettings } = useAdminDraftSettings(selectedLeague?.id)
  const [busyAction, setBusyAction] = useState<string | null>(null)

  if (!selectedLeague) {
    return (
      <Card className="rounded-[28px] border border-[#ddd5c6] bg-white/88 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
        <CardContent className="px-6 py-10 text-sm text-slate-500">
          Create or select a league to manage draft controls.
        </CardContent>
      </Card>
    )
  }

  const runDraftAction = async (
    actionKey: string,
    successMessage: string,
    action: () => Promise<unknown>,
  ) => {
    setBusyAction(actionKey)

    try {
      await action()
      await refreshDraftSettings()
      toast.success(successMessage)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update the draft')
    } finally {
      setBusyAction(null)
    }
  }

  return (
    <div className="space-y-6">
      <DraftStatusBanner draftSettings={draftSettings} />

      <DraftActionGrid
        status={draftSettings?.status}
        busyAction={busyAction}
        onStart={() =>
          void runDraftAction(
            'start',
            `Started the draft for ${selectedLeague.name}`,
            () => ADMIN_API.startDraft(selectedLeague.id),
          )
        }
        onPause={() =>
          void runDraftAction(
            'pause',
            `Paused the draft for ${selectedLeague.name}`,
            () => ADMIN_API.pauseDraft(selectedLeague.id),
          )
        }
        onLock={() =>
          void runDraftAction(
            'lock',
            `Locked the draft for ${selectedLeague.name}`,
            () => ADMIN_API.lockDraft(selectedLeague.id),
          )
        }
        onReset={() =>
          void runDraftAction(
            'reset',
            `Reset the draft for ${selectedLeague.name}`,
            () => ADMIN_API.resetDraft(selectedLeague.id),
          )
        }
      />

    </div>
  )
}
