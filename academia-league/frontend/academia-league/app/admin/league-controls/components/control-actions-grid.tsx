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
    <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="px-5 py-4">
        <div className="flex items-center gap-3">
          <span className={`flex h-10 w-10 items-center justify-center rounded-[12px] ${tone}`}>
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <CardTitle className="text-lg font-semibold tracking-tight text-slate-900">
              {title}
            </CardTitle>
            <p className="text-sm text-slate-500">{description}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="grid gap-4 px-5 pb-5 pt-0">
        <p className="text-sm leading-6 text-slate-500">{copy}</p>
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
    <div className="grid gap-4 xl:grid-cols-2">
      <ActionCard
        icon={Lock}
        tone="bg-orange-100 text-orange-500"
        title="Lock League"
        description="Prevent all changes to rosters and settings"
        copy="Locking the league freezes team rosters, blocks new grade submissions, and disables scoring updates until the season is archived."
        buttonLabel="Lock League"
        buttonClassName="h-9 w-fit rounded-lg bg-orange-500 px-4 text-sm hover:bg-orange-600"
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
        buttonClassName="h-9 w-fit rounded-lg bg-[#458bd1] px-4 text-sm hover:bg-[#3c7fc1]"
        onClick={onArchive}
        isBusy={busyAction === 'archive'}
      />

      <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
        <CardHeader className="px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-emerald-100 text-emerald-600">
              <Download className="h-5 w-5" />
            </span>
            <div>
              <CardTitle className="text-lg font-semibold tracking-tight text-slate-900">
                Export League Data
              </CardTitle>
              <p className="text-sm text-slate-500">Download all league data as CSV or JSON</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="grid gap-4 px-5 pb-5 pt-0">
          <p className="text-sm leading-6 text-slate-500">
            Export complete league records including participant data, grades, scores, audit logs,
            and configuration for reporting or migration.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={onExportCsv}
              disabled={busyAction === 'export-csv'}
              className="h-9 rounded-lg border-[#d8d0c1] bg-white px-4 text-sm text-slate-800"
            >
              {busyAction === 'export-csv' ? 'Exporting...' : 'Export CSV'}
            </Button>
            <Button
              variant="outline"
              onClick={onExportJson}
              disabled={busyAction === 'export-json'}
              className="h-9 rounded-lg border-[#d8d0c1] bg-white px-4 text-sm text-slate-800"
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
        buttonClassName="h-9 w-fit rounded-lg bg-rose-500 px-4 text-sm hover:bg-rose-600"
        onClick={onReset}
        isBusy={busyAction === 'reset'}
      />
    </div>
  )
}
