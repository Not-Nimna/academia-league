'use client'

import { Search } from 'lucide-react'

import { Input } from '@/app/leagues/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/leagues/components/ui/select'

interface ActivityFiltersProps {
  searchQuery: string
  typeFilter: string
  onSearchChange: (value: string) => void
  onTypeFilterChange: (value: string) => void
}

export function ActivityFilters({
  searchQuery,
  typeFilter,
  onSearchChange,
  onTypeFilterChange,
}: ActivityFiltersProps) {
  return (
    <div className="flex flex-col gap-3 md:flex-row">
      <div className="relative flex-1">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <Input
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search activity..."
          className="h-12 rounded-[16px] border-[#ddd5c6] bg-white pl-11 text-lg shadow-none"
        />
      </div>

      <Select value={typeFilter} onValueChange={onTypeFilterChange}>
        <SelectTrigger className="h-12 w-full rounded-[16px] border-[#ddd5c6] bg-white text-lg shadow-none md:w-[180px]">
          <SelectValue placeholder="All Actions" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Actions</SelectItem>
          <SelectItem value="grade_approved">Grade Approved</SelectItem>
          <SelectItem value="grade_rejected">Grade Rejected</SelectItem>
          <SelectItem value="member_invited">Member Invited</SelectItem>
          <SelectItem value="member_joined">Member Joined</SelectItem>
          <SelectItem value="scoring_updated">Scoring Updated</SelectItem>
          <SelectItem value="role_changed">Role Changed</SelectItem>
          <SelectItem value="draft_updated">Draft Updated</SelectItem>
          <SelectItem value="config_updated">Config Updated</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
