'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { Card, CardContent } from '@/app/leagues/components/ui/card'
import { ADMIN_API } from '@/lib/features/admin/api'
import { useAdminDraftSettings, useAdminWorkspace } from '@/lib/features/admin/hooks'

import { DraftActionGrid } from './components/draft-action-grid'
import { DraftOrderCard } from './components/draft-order-card'
import { DraftSettingsCard } from './components/draft-settings-card'
import { DraftStatusBanner } from './components/draft-status-banner'

export default function DraftControlsPage() {
  const { selectedLeague } = useAdminWorkspace()
  const { draftSettings, refreshDraftSettings } = useAdminDraftSettings(selectedLeague?.id)
  const [draftType, setDraftType] = useState('snake')
  const [timePerPick, setTimePerPick] = useState('60')
  const [rounds, setRounds] = useState('8')
  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!draftSettings) return

    setTimePerPick(String(draftSettings.timePerPick))
    setRounds(String(draftSettings.rounds))
  }, [draftSettings])

  if (!selectedLeague) {
    return (
      <Card className="rounded-[24px] border-[#e4ddd2] bg-white py-0">
        <CardContent className="px-7 py-8 text-lg text-slate-500">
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

  const handleSaveSettings = async () => {
    setIsSaving(true)

    try {
      await ADMIN_API.updateDraftSettings(selectedLeague.id, {
        timePerPick: Number(timePerPick),
        rounds: Number(rounds),
        snakeDraft: draftType === 'snake',
      })
      await refreshDraftSettings()
      toast.success(`Saved draft settings for ${selectedLeague.name}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save draft settings')
    } finally {
      setIsSaving(false)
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

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <DraftSettingsCard
          draftType={draftType}
          timePerPick={timePerPick}
          rounds={rounds}
          isSaving={isSaving}
          onDraftTypeChange={setDraftType}
          onTimePerPickChange={setTimePerPick}
          onRoundsChange={setRounds}
          onSave={() => void handleSaveSettings()}
        />

        <DraftOrderCard
          draftOrder={draftSettings?.draftOrder ?? []}
          isRandomizing={busyAction === 'randomize'}
          onRandomize={() =>
            void runDraftAction(
              'randomize',
              `Randomized the draft order for ${selectedLeague.name}`,
              () => ADMIN_API.randomizeDraftOrder(selectedLeague.id),
            )
          }
        />
      </div>
    </div>
  )
}
