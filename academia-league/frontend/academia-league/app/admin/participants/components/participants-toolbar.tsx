'use client'

import { Search, UserPlus } from 'lucide-react'

import { Button } from '@/app/leagues/components/ui/button'
import { Input } from '@/app/leagues/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/leagues/components/ui/select'

interface ParticipantsToolbarProps {
  searchQuery: string
  roleFilter: string
  statusFilter: string
  onSearchChange: (value: string) => void
  onRoleChange: (value: string) => void
  onStatusChange: (value: string) => void
  onInvite: () => void
}

export function ParticipantsToolbar({
  searchQuery,
  roleFilter,
  statusFilter,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onInvite,
}: ParticipantsToolbarProps) {
  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex flex-1 flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search participants..."
            className="h-10 rounded-[12px] border-[#ddd5c6] bg-white pl-9 text-sm shadow-none"
          />
        </div>

        <Select value={roleFilter} onValueChange={onRoleChange}>
          <SelectTrigger className="h-10 w-full rounded-[12px] border-[#ddd5c6] bg-white text-sm shadow-none md:w-[150px]">
            <SelectValue placeholder="All Roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="moderator">Moderator</SelectItem>
            <SelectItem value="member">Member</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={onStatusChange}>
          <SelectTrigger className="h-10 w-full rounded-[12px] border-[#ddd5c6] bg-white text-sm shadow-none md:w-[150px]">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        size="sm"
        onClick={onInvite}
        className="rounded-lg bg-[#458bd1] px-4 text-sm shadow-[0_6px_14px_rgba(69,139,209,0.22)] hover:bg-[#3c7fc1]"
      >
        <UserPlus className="h-4 w-4" />
        Invite User
      </Button>
    </div>
  )
}
