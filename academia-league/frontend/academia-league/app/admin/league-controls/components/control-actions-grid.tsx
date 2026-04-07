'use client'

import type { ComponentType } from 'react'
import { Archive, Download, Lock, RotateCcw } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'

interface ControlActionsGridProps {
  busyAction: string | null
  onLock: () => void
  onArchive: () => void
  onExportCsv: () => void
  onExportJson: () => void
  onReset: () => void
}

function ActionCard({
  icon,
  tone,
  title,
  description,
  copy,
  buttonLabel,
  buttonClassName,
  onClick,
  isBusy,
}: {
  icon: ComponentType<{ className?: string }>
  tone: string
  title: string
  description: string
  copy: string
  buttonLabel: string
  buttonClassName: string
  onClick: () => void
  isBusy?: boolean
}) {
  const Icon = icon

  return (
    <Card className="gap-0 rounded-[24px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="px-7 py-5">
        <div className="flex items-center gap-4">
          <span className={`flex h-14 w-14 items-center justify-center rounded-[18px] ${tone}`}>
            <Icon className="h-7 w-7" />
          </span>
          <div>
            <CardTitle className="text-[2rem] font-bold tracking-[-0.03em] text-slate-900">
              {title}
            </CardTitle>
            <p className="text-lg text-slate-500">{description}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="grid gap-5 px-7 pb-7 pt-0">
        <p className="text-xl leading-8 text-slate-500">{copy}</p>
        <Button onClick={onClick} disabled={isBusy} className={buttonClassName}>
          {isBusy ? 'Working...' : buttonLabel}
        </Button>
      </CardContent>
    </Card>
  )
}

export function ControlActionsGrid({
  busyAction,
  onLock,
  onArchive,
  onExportCsv,
  onExportJson,
  onReset,
}: ControlActionsGridProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <ActionCard
        icon={Lock}
        tone="bg-orange-100 text-orange-500"
        title="Lock League"
        description="Prevent all changes to rosters and settings"
        copy="Locking the league freezes team rosters, blocks new grade submissions, and disables scoring updates until the season is archived."
        buttonLabel="Lock League"
        buttonClassName="h-12 w-fit rounded-xl bg-orange-500 px-6 text-lg hover:bg-orange-600"
        onClick={onLock}
        isBusy={busyAction === 'lock'}
      />

      <ActionCard
        icon={Archive}
        tone="bg-[#eaf2ff] text-[#458bd1]"
        title="Archive League"
        description="Move league to read-only archive"
        copy="Archiving preserves all league data, scores, and history in a read-only state so it can be reviewed after the season ends."
        buttonLabel="Archive League"
        buttonClassName="h-12 w-fit rounded-xl bg-[#458bd1] px-6 text-lg hover:bg-[#3c7fc1]"
        onClick={onArchive}
        isBusy={busyAction === 'archive'}
      />

      <Card className="gap-0 rounded-[24px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
        <CardHeader className="px-7 py-5">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-emerald-100 text-emerald-600">
              <Download className="h-7 w-7" />
            </span>
            <div>
              <CardTitle className="text-[2rem] font-bold tracking-[-0.03em] text-slate-900">
                Export League Data
              </CardTitle>
              <p className="text-lg text-slate-500">Download all league data as CSV or JSON</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="grid gap-5 px-7 pb-7 pt-0">
          <p className="text-xl leading-8 text-slate-500">
            Export complete league records including participant data, grades, scores, audit logs,
            and configuration for reporting or migration.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={onExportCsv}
              disabled={busyAction === 'export-csv'}
              className="h-12 rounded-xl border-[#d8d0c1] bg-white px-6 text-lg text-slate-800"
            >
              {busyAction === 'export-csv' ? 'Exporting...' : 'Export CSV'}
            </Button>
            <Button
              variant="outline"
              onClick={onExportJson}
              disabled={busyAction === 'export-json'}
              className="h-12 rounded-xl border-[#d8d0c1] bg-white px-6 text-lg text-slate-800"
            >
              {busyAction === 'export-json' ? 'Exporting...' : 'Export JSON'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <ActionCard
        icon={RotateCcw}
        tone="bg-rose-100 text-rose-500"
        title="Reset League"
        description="Clear all scores and start fresh"
        copy="Resetting clears grade submissions, scores, draft data, and activity history. Participants and configuration remain in place."
        buttonLabel="Reset League"
        buttonClassName="h-12 w-fit rounded-xl bg-rose-500 px-6 text-lg hover:bg-rose-600"
        onClick={onReset}
        isBusy={busyAction === 'reset'}
      />
    </div>
  )
}
