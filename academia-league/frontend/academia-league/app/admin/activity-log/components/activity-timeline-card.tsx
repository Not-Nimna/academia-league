'use client'

import {
  CheckCircle2,
  FileText,
  Settings,
  Shield,
  UserPlus,
  XCircle,
  Zap,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/app/leagues/components/ui/card'
import type { ActivityLogEntry } from '@/lib/features/leagues/types'

interface ActivityTimelineCardProps {
  entries: ActivityLogEntry[]
  totalEntries: number
}

function formatRelativeTime(dateString: string) {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.max(1, Math.floor(diff / (1000 * 60)))
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (minutes < 60) return `${minutes} min ago`
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  return `${days} day${days > 1 ? 's' : ''} ago`
}

function getActivityAppearance(type: string) {
  switch (type) {
    case 'grade_approved':
      return {
        icon: CheckCircle2,
        iconClassName: 'bg-emerald-100 text-emerald-600',
      }
    case 'grade_rejected':
      return {
        icon: XCircle,
        iconClassName: 'bg-rose-100 text-rose-500',
      }
    case 'member_invited':
    case 'member_joined':
      return {
        icon: UserPlus,
        iconClassName: 'bg-[#eaf2ff] text-[#458bd1]',
      }
    case 'role_changed':
      return {
        icon: Shield,
        iconClassName: 'bg-[#eef4fb] text-[#5f95c8]',
      }
    case 'draft_updated':
      return {
        icon: Zap,
        iconClassName: 'bg-orange-100 text-orange-500',
      }
    case 'scoring_updated':
    case 'config_updated':
      return {
        icon: Settings,
        iconClassName: 'bg-amber-100 text-amber-600',
      }
    default:
      return {
        icon: FileText,
        iconClassName: 'bg-slate-100 text-slate-500',
      }
  }
}

export function ActivityTimelineCard({
  entries,
  totalEntries,
}: ActivityTimelineCardProps) {
  return (
    <Card className="gap-0 rounded-[18px] border-[#e4ddd2] bg-white py-0 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <CardHeader className="border-b border-[#efe8db] px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-lg font-semibold tracking-tight text-slate-900">
            Activity Timeline
          </CardTitle>
          <span className="text-sm text-slate-500">
            Showing {entries.length} of {totalEntries} entries
          </span>
        </div>
      </CardHeader>

      <CardContent className="px-0 py-0">
        {entries.length === 0 ? (
          <div className="px-5 py-7 text-sm text-slate-500">
            No activity matches the current filters.
          </div>
        ) : (
          entries.map((entry) => {
            const appearance = getActivityAppearance(entry.type)
            const Icon = appearance.icon

            return (
              <div
                key={entry.id}
                className="mx-4 my-3 rounded-xl border bg-card p-4 shadow-sm transition-colors hover:bg-accent/15"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] ${appearance.iconClassName}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-foreground">{entry.description}</span>
                      <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                        {entry.actor === 'System' ? 'System' : 'Admin'}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {entry.actor}{entry.details ? ` • ${entry.details}` : ''}
                    </p>
                  </div>
                  <time className="whitespace-nowrap text-xs text-muted-foreground" dateTime={entry.createdAt}>
                    {formatRelativeTime(entry.createdAt)}
                  </time>
                </div>
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
