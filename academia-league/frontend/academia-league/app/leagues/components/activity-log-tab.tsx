'use client'

import { useEffect, useState } from 'react'
import { Search, CheckCircle, XCircle, UserPlus, Settings, Users, FileText } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Input } from './input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select'
import { LEAGUES_API } from '@/lib/features/leagues'
import type { ActivityLogEntry } from '@/lib/features/leagues'

/**
 * ActivityLogTab - Admin interface for viewing league activity
 * 
 * TODO: Backend Integration
 * - GET /api/leagues/:leagueId/activity - Fetch activity logs (paginated)
 * - Query params: type, search, limit, offset
 * - Real-time updates via WebSocket for live activity feed
 */
interface ActivityLogTabProps {
  leagueId: string
}

export function ActivityLogTab({ leagueId }: ActivityLogTabProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([])

  useEffect(() => {
    let cancelled = false

    void LEAGUES_API.getActivityLog(leagueId).then((entries) => {
      if (cancelled) return
      setActivityLog(entries)
    })

    return () => {
      cancelled = true
    }
  }, [leagueId])

  const getIcon = (type: string) => {
    switch (type) {
      case 'grade_approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'grade_rejected':
        return <XCircle className="h-4 w-4 text-red-600" />
      case 'member_invited':
      case 'member_joined':
        return <UserPlus className="h-4 w-4 text-blue-600" />
      case 'scoring_updated':
      case 'config_updated':
      case 'draft_updated':
        return <Settings className="h-4 w-4 text-amber-600" />
      case 'role_changed':
        return <Users className="h-4 w-4 text-purple-600" />
      default:
        return <FileText className="h-4 w-4 text-muted-foreground" />
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (minutes < 60) return `${minutes} min ago`
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    return `${days} day${days > 1 ? 's' : ''} ago`
  }

  const filteredLogs = activityLog.filter(log => {
    if (searchQuery && !log.description.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !log.details?.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false
    }
    if (typeFilter !== 'all' && log.type !== typeFilter) return false
    return true
  })

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search activity..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40 bg-card">
                <SelectValue placeholder="All Actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="grade_approved">Grade Approved</SelectItem>
                <SelectItem value="grade_rejected">Grade Rejected</SelectItem>
                <SelectItem value="member_invited">Member Invited</SelectItem>
                <SelectItem value="member_joined">Member Joined</SelectItem>
                <SelectItem value="scoring_updated">Scoring Updated</SelectItem>
                <SelectItem value="config_updated">Config Updated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
              <CardTitle className="text-base">Activity Timeline</CardTitle>
              <span className="text-sm text-muted-foreground">
              Showing {filteredLogs.length} of {activityLog.length} entries
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-4">
                <div className="mt-1 p-2 rounded-full bg-muted">
                  {getIcon(log.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{log.description}</span>
                    <span className="text-xs text-muted-foreground">- {formatTime(log.createdAt)}</span>
                  </div>
                  {log.details && (
                    <p className="text-sm text-muted-foreground mt-1">{log.details}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">by {log.actor}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

